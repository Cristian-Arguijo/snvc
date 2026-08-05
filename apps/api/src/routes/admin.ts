import { Router } from "express"
import bcrypt from "bcryptjs"
import { db } from "../db/client"
import { requireAuth, type AuthRequest } from "../middleware/auth"

export const adminRouter = Router()

adminRouter.use(requireAuth)

async function adminCentroIds(userId: string): Promise<number[]> {
  const result = await db.query(
    `SELECT centro_salud_id FROM personal_salud
     WHERE usuario_id = $1 AND activo = true`,
    [userId]
  )
  return result.rows.map((r) => r.centro_salud_id)
}

function toPersonalItem(row: Record<string, unknown>) {
  return {
    id: row.id,
    numeroIdentidad: row.numero_identidad,
    nombres: row.nombres,
    apellidos: row.apellidos,
    telefono: row.telefono ?? null,
    codigoEmpleado: row.codigo_empleado,
    centroId: row.centro_salud_id,
    centroNombre: row.centro_nombre,
    municipioId: row.municipio_id ?? null,
    activo: row.activo_personal === true || row.activo_personal === undefined ? row.activo_usuario : row.activo_personal,
    creadoEn: row.creado_en,
  }
}

adminRouter.get("/personal", async (req: AuthRequest, res) => {
  if (req.userRol !== "administrador") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo administradores" } })
    return
  }

  const userId = req.userId!
  const url = new URL(req.url, `http://${req.headers.host}`)
  const activoParam = url.searchParams.get("activo")
  const centroIdParam = url.searchParams.get("centroId")
  const qParam = url.searchParams.get("q")?.trim() ?? ""

  try {
    const centroIds = await adminCentroIds(userId)
    if (centroIds.length === 0) {
      res.json({ items: [] })
      return
    }

    const params: unknown[] = [centroIds]
    let where = `ps.centro_salud_id = ANY($1::int[])`
    if (centroIdParam) {
      params.push(parseInt(centroIdParam, 10))
      where += ` AND ps.centro_salud_id = $${params.length}`
    }
    if (activoParam === "true") {
      where += ` AND ps.activo = true AND u.activo = true`
    } else if (activoParam === "false") {
      where += ` AND (ps.activo = false OR u.activo = false)`
    }
    if (qParam.length >= 2) {
      const pattern = `%${qParam}%`
      params.push(pattern)
      where += ` AND (u.nombres ILIKE $${params.length}
        OR u.apellidos ILIKE $${params.length}
        OR u.numero_identidad ILIKE $${params.length}
        OR ps.codigo_empleado ILIKE $${params.length})`
    }

    const result = await db.query(
      `SELECT
         u.id, u.numero_identidad, u.nombres, u.apellidos, u.telefono,
         u.activo AS activo_usuario, u.creado_en,
         ps.codigo_empleado, ps.activo AS activo_personal, ps.municipio_id,
         ps.centro_salud_id, cs.nombre AS centro_nombre
       FROM personal_salud ps
       JOIN usuarios u ON u.id = ps.usuario_id
       JOIN centros_salud cs ON cs.id = ps.centro_salud_id
       WHERE ${where}
       ORDER BY u.nombres ASC, u.apellidos ASC`,
      params
    )

    res.json({ items: result.rows.map(toPersonalItem) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

adminRouter.post("/personal", async (req: AuthRequest, res) => {
  if (req.userRol !== "administrador") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo administradores" } })
    return
  }

  const {
    numeroIdentidad, nombres, apellidos, telefono, sexo, fechaNacimiento,
    codigoEmpleado, centroSaludId, password,
  } = req.body ?? {}

  if (!numeroIdentidad || !nombres || !apellidos || !codigoEmpleado || !centroSaludId || !password) {
    res.status(400).json({ error: { code: "invalid_body", message: "Faltan datos requeridos" } })
    return
  }
  if (typeof password !== "string" || password.length < 8) {
    res.status(400).json({ error: { code: "invalid_body", message: "La contraseña debe tener al menos 8 caracteres" } })
    return
  }

  const userId = req.userId!

  try {
    const centroIds = await adminCentroIds(userId)
    if (!centroIds.includes(centroSaludId)) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "El centro no está vinculado a tu cuenta" } })
      return
    }

    const centro = await db.query(`SELECT id FROM centros_salud WHERE id = $1 AND activo = true`, [centroSaludId])
    if (centro.rows.length === 0) {
      res.status(404).json({ error: { code: "not_found", message: "Centro no encontrado" } })
      return
    }

    const dupUser = await db.query(`SELECT id FROM usuarios WHERE numero_identidad = $1`, [numeroIdentidad])
    if (dupUser.rows[0]) {
      res.status(409).json({ error: { code: "duplicate", message: "Número de identidad ya registrado" } })
      return
    }

    const dupCode = await db.query(
      `SELECT usuario_id FROM personal_salud WHERE codigo_empleado = $1`,
      [codigoEmpleado]
    )
    if (dupCode.rows[0]) {
      res.status(409).json({ error: { code: "duplicate", message: "Código de empleado ya registrado" } })
      return
    }

    const hash = await bcrypt.hash(password, 10)
    const newUser = await db.query(
      `INSERT INTO usuarios (
         numero_identidad, nombres, apellidos, sexo, fecha_nacimiento,
         telefono, rol, contrasena_hash, activo
       ) VALUES ($1, $2, $3, $4, $5, $6, 'personal_salud', $7, true)
       RETURNING id`,
      [numeroIdentidad, nombres, apellidos, sexo || "O", fechaNacimiento || null, telefono || null, hash]
    )
    const newUserId = newUser.rows[0].id

    await db.query(
      `INSERT INTO personal_salud (usuario_id, codigo_empleado, municipio_id, activo, centro_salud_id)
       VALUES ($1, $2, $3, true, $4)`,
      [newUserId, codigoEmpleado, null, centroSaludId]
    )

    const fresh = await db.query(
      `SELECT
         u.id, u.numero_identidad, u.nombres, u.apellidos, u.telefono,
         u.activo AS activo_usuario, u.creado_en,
         ps.codigo_empleado, ps.activo AS activo_personal, ps.municipio_id,
         ps.centro_salud_id, cs.nombre AS centro_nombre
       FROM personal_salud ps
       JOIN usuarios u ON u.id = ps.usuario_id
       JOIN centros_salud cs ON cs.id = ps.centro_salud_id
       WHERE u.id = $1`,
      [newUserId]
    )
    res.status(201).json({ personal: toPersonalItem(fresh.rows[0]) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

adminRouter.patch("/personal/:id/desactivar", async (req: AuthRequest, res) => {
  if (req.userRol !== "administrador") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo administradores" } })
    return
  }

  const targetId = req.params.id
  const userId = req.userId!

  try {
    const centroIds = await adminCentroIds(userId)
    if (centroIds.length === 0) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "Sin centros vinculados" } })
      return
    }

    const target = await db.query(
      `SELECT ps.centro_salud_id FROM personal_salud ps
       WHERE ps.usuario_id = $1`,
      [targetId]
    )
    if (target.rows.length === 0 || !centroIds.includes(target.rows[0].centro_salud_id)) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "El personal no pertenece a tus centros" } })
      return
    }

    await db.query(`UPDATE usuarios SET activo = false WHERE id = $1`, [targetId])
    await db.query(`UPDATE personal_salud SET activo = false WHERE usuario_id = $1`, [targetId])

    const fresh = await db.query(
      `SELECT
         u.id, u.numero_identidad, u.nombres, u.apellidos, u.telefono,
         u.activo AS activo_usuario, u.creado_en,
         ps.codigo_empleado, ps.activo AS activo_personal, ps.municipio_id,
         ps.centro_salud_id, cs.nombre AS centro_nombre
       FROM personal_salud ps
       JOIN usuarios u ON u.id = ps.usuario_id
       JOIN centros_salud cs ON cs.id = ps.centro_salud_id
       WHERE u.id = $1`,
      [targetId]
    )
    res.json({ personal: toPersonalItem(fresh.rows[0]) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// Reactiva a alguien que quedo desactivado. Es el mismo chequeo de
// pertenencia al centro que el desactivar, solo cambia el valor que se guarda.
adminRouter.patch("/personal/:id/activar", async (req: AuthRequest, res) => {
  if (req.userRol !== "administrador") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo administradores" } })
    return
  }

  const targetId = req.params.id
  const userId = req.userId!

  try {
    const centroIds = await adminCentroIds(userId)
    if (centroIds.length === 0) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "Sin centros vinculados" } })
      return
    }

    const target = await db.query(
      `SELECT ps.centro_salud_id FROM personal_salud ps
       WHERE ps.usuario_id = $1`,
      [targetId]
    )
    if (target.rows.length === 0 || !centroIds.includes(target.rows[0].centro_salud_id)) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "El personal no pertenece a tus centros" } })
      return
    }

    await db.query(`UPDATE usuarios SET activo = true WHERE id = $1`, [targetId])
    await db.query(`UPDATE personal_salud SET activo = true WHERE usuario_id = $1`, [targetId])

    const fresh = await db.query(
      `SELECT
         u.id, u.numero_identidad, u.nombres, u.apellidos, u.telefono,
         u.activo AS activo_usuario, u.creado_en,
         ps.codigo_empleado, ps.activo AS activo_personal, ps.municipio_id,
         ps.centro_salud_id, cs.nombre AS centro_nombre
       FROM personal_salud ps
       JOIN usuarios u ON u.id = ps.usuario_id
       JOIN centros_salud cs ON cs.id = ps.centro_salud_id
       WHERE u.id = $1`,
      [targetId]
    )
    res.json({ personal: toPersonalItem(fresh.rows[0]) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})
