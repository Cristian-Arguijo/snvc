import { Router } from "express"
import { db } from "../db/client"
import { requireAuth, type AuthRequest } from "../middleware/auth"

export const vacunasRouter = Router()

vacunasRouter.use(requireAuth)

const ROLES_PERMITIDOS = ["personal_salud", "administrador"]

function checkRol(req: AuthRequest, res: import("express").Response): boolean {
  if (!req.userRol || !ROLES_PERMITIDOS.includes(req.userRol)) {
    res.status(403).json({ error: { code: "forbidden_role", message: "No autorizado" } })
    return false
  }
  return true
}

/** Centros de salud a los que pertenece el usuario autenticado (enfermera o admin) */
async function centrosDelUsuario(userId: string): Promise<number[]> {
  const result = await db.query(
    `SELECT centro_salud_id FROM usuarios_centros
     WHERE usuario_id = $1 AND activo = true`,
    [userId]
  )
  return result.rows.map((r) => r.centro_salud_id)
}

const SELECT_BASE = `
  SELECT
    cv.id, cv.vacuna_id, vc.nombre AS vacuna_nombre, cv.numero_dosis, cv.estado,
    cv.fecha_programada, cv.fecha_aplicada, cv.fecha_proxima_dosis, cv.motivo_rechazo,
    cv.observaciones, cv.municipio_aplicacion_id, cv.centro_aplicacion_id, cv.fecha_validacion,
    inf.id AS infante_id, inf.numero_identidad AS infante_numero_identidad, inf.nombres AS infante_nombres,
    inf.apellidos AS infante_apellidos, inf.fecha_nacimiento AS infante_fecha_nacimiento, inf.sexo AS infante_sexo,
    reg.id AS registrado_por_id, reg.nombres AS registrado_por_nombres, reg.apellidos AS registrado_por_apellidos,
    regps.codigo_empleado AS registrado_por_codigo,
    val.id AS validado_por_id, val.nombres AS validado_por_nombres, val.apellidos AS validado_por_apellidos,
    valps.codigo_empleado AS validado_por_codigo,
    cs.id AS centro_id, cs.nombre AS centro_nombre, cs.codigo AS centro_codigo
  FROM carnet_vacunacion cv
  JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
  JOIN infantes inf ON inf.id = cv.infante_id
  LEFT JOIN usuarios reg ON reg.id = cv.registrado_por
  LEFT JOIN personal_salud regps ON regps.usuario_id = reg.id
  LEFT JOIN usuarios val ON val.id = cv.validado_por
  LEFT JOIN personal_salud valps ON valps.usuario_id = val.id
  LEFT JOIN centros_salud cs ON cs.id = cv.centro_aplicacion_id
`

function toVacuna(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    vacunaId: row.vacuna_id,
    vacunaNombre: row.vacuna_nombre,
    numeroDosis: row.numero_dosis,
    estado: row.estado,
    fechaProgramada: row.fecha_programada ?? null,
    fechaAplicada: row.fecha_aplicada ?? null,
    fechaProximaDosis: row.fecha_proxima_dosis ?? null,
    motivoRechazo: row.motivo_rechazo ?? null,
    observaciones: row.observaciones ?? null,
    municipioAplicacionId: row.municipio_aplicacion_id ?? null,
    centroAplicacionId: row.centro_aplicacion_id ?? null,
    fechaValidacion: row.fecha_validacion ?? null,
    infante: {
      id: row.infante_id,
      numeroIdentidad: row.infante_numero_identidad ?? undefined,
      nombres: row.infante_nombres,
      apellidos: row.infante_apellidos,
      fechaNacimiento: row.infante_fecha_nacimiento ?? undefined,
      sexo: row.infante_sexo ?? undefined,
    },
    registradoPor: row.registrado_por_id
      ? {
          id: row.registrado_por_id,
          nombres: row.registrado_por_nombres,
          apellidos: row.registrado_por_apellidos,
          codigoEmpleado: row.registrado_por_codigo ?? undefined,
        }
      : null,
    validadoPor: row.validado_por_id
      ? {
          id: row.validado_por_id,
          nombres: row.validado_por_nombres,
          apellidos: row.validado_por_apellidos,
          codigoEmpleado: row.validado_por_codigo ?? undefined,
        }
      : null,
    centroAplicacion: row.centro_id
      ? { id: row.centro_id, nombre: row.centro_nombre, codigo: row.centro_codigo }
      : null,
  }
}

function parseCursor(cursor: unknown): number {
  const n = typeof cursor === "string" ? parseInt(cursor, 10) : 0
  return Number.isFinite(n) && n > 0 ? n : 0
}

// GET /api/vacunas — bandeja filtrable por estado (pendientes, aplicadas, rechazadas, etc.)
vacunasRouter.get("/", async (req: AuthRequest, res) => {
  if (!checkRol(req, res)) return

  const { estado, vacunaNombre, desde, hasta, cursor } = req.query
  const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? "20"), 10) || 20, 1), 100)
  const offset = parseCursor(cursor)

  try {
    const centroIds = await centrosDelUsuario(req.userId!)
    if (centroIds.length === 0) {
      res.json({ items: [], nextCursor: null, total: 0 })
      return
    }

    const params: unknown[] = [centroIds]
    let where = `cv.centro_aplicacion_id = ANY($1::int[])`

    if (estado) {
      params.push(String(estado))
      where += ` AND cv.estado = $${params.length}`
    }
    if (vacunaNombre) {
      params.push(String(vacunaNombre))
      where += ` AND vc.nombre = $${params.length}`
    }
    if (desde) {
      params.push(String(desde))
      where += ` AND cv.fecha_programada >= $${params.length}`
    }
    if (hasta) {
      params.push(String(hasta))
      where += ` AND cv.fecha_programada <= $${params.length}`
    }

    const totalResult = await db.query(
      `SELECT COUNT(*) AS total
       FROM carnet_vacunacion cv
       JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
       WHERE ${where}`,
      params
    )
    const total = parseInt(totalResult.rows[0]?.total ?? "0", 10)

    params.push(limit)
    params.push(offset)
    const result = await db.query(
      `${SELECT_BASE}
       WHERE ${where}
       ORDER BY cv.fecha_programada DESC NULLS LAST, cv.id DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    )

    const items = result.rows.map(toVacuna)
    const nextOffset = offset + items.length
    const nextCursor = nextOffset < total ? String(nextOffset) : null

    res.json({ items, nextCursor, total })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// GET /api/vacunas/historial — vacunas ya resueltas (aplicadas o rechazadas)
vacunasRouter.get("/historial", async (req: AuthRequest, res) => {
  if (!checkRol(req, res)) return

  const { resultado, desde, hasta, cursor } = req.query
  const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? "20"), 10) || 20, 1), 100)
  const offset = parseCursor(cursor)

  try {
    const centroIds = await centrosDelUsuario(req.userId!)
    if (centroIds.length === 0) {
      res.json({ items: [], nextCursor: null, total: 0 })
      return
    }

    const params: unknown[] = [centroIds]
    let where = `cv.centro_aplicacion_id = ANY($1::int[])`

    if (resultado) {
      params.push(String(resultado))
      where += ` AND cv.estado = $${params.length}`
    } else {
      where += ` AND cv.estado IN ('aplicada', 'rechazada')`
    }
    if (desde) {
      params.push(String(desde))
      where += ` AND cv.fecha_validacion >= $${params.length}`
    }
    if (hasta) {
      params.push(String(hasta))
      where += ` AND cv.fecha_validacion <= $${params.length}`
    }

    const totalResult = await db.query(
      `SELECT COUNT(*) AS total FROM carnet_vacunacion cv WHERE ${where}`,
      params
    )
    const total = parseInt(totalResult.rows[0]?.total ?? "0", 10)

    params.push(limit)
    params.push(offset)
    const result = await db.query(
      `${SELECT_BASE}
       WHERE ${where}
       ORDER BY cv.fecha_validacion DESC NULLS LAST, cv.id DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    )

    const items = result.rows.map(toVacuna)
    const nextOffset = offset + items.length
    const nextCursor = nextOffset < total ? String(nextOffset) : null

    res.json({ items, nextCursor, total })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// GET /api/vacunas/:id — detalle de una vacuna
vacunasRouter.get("/:id", async (req: AuthRequest, res) => {
  if (!checkRol(req, res)) return

  try {
    const centroIds = await centrosDelUsuario(req.userId!)
    const result = await db.query(`${SELECT_BASE} WHERE cv.id = $1`, [req.params.id])
    const row = result.rows[0]

    if (!row || !centroIds.includes(row.centro_aplicacion_id)) {
      res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada" } })
      return
    }

    res.json(toVacuna(row))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// POST /api/vacunas/:id/verificar — la enfermera confirma un registro pendiente
vacunasRouter.post("/:id/verificar", async (req: AuthRequest, res) => {
  if (!checkRol(req, res)) return

  const { nota } = req.body ?? {}
  const userId = req.userId!

  try {
    const centroIds = await centrosDelUsuario(userId)
    const current = await db.query(
      `SELECT id, estado, centro_aplicacion_id, observaciones FROM carnet_vacunacion WHERE id = $1`,
      [req.params.id]
    )
    const row = current.rows[0]
    if (!row || !centroIds.includes(row.centro_aplicacion_id)) {
      res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada" } })
      return
    }
    if (row.estado !== "pendiente_verificacion") {
      res.status(409).json({ error: { code: "invalid_state", message: "La vacuna ya fue resuelta" } })
      return
    }

    const nuevasObservaciones = nota
      ? [row.observaciones, `Nota de verificación: ${nota}`].filter(Boolean).join(" | ")
      : row.observaciones

    await db.query(
      `UPDATE carnet_vacunacion
       SET estado = 'aplicada',
           validado_por = $1,
           fecha_validacion = NOW(),
           observaciones = $2,
           motivo_rechazo = NULL
       WHERE id = $3`,
      [userId, nuevasObservaciones, req.params.id]
    )

    const fresh = await db.query(`${SELECT_BASE} WHERE cv.id = $1`, [req.params.id])
    res.json(toVacuna(fresh.rows[0]))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// POST /api/vacunas/:id/rechazar — la enfermera rechaza un registro pendiente
vacunasRouter.post("/:id/rechazar", async (req: AuthRequest, res) => {
  if (!checkRol(req, res)) return

  const { motivo } = req.body ?? {}
  const userId = req.userId!

  if (!motivo || typeof motivo !== "string" || motivo.trim().length < 10) {
    res.status(400).json({ error: { code: "invalid_body", message: "El motivo debe tener al menos 10 caracteres" } })
    return
  }

  try {
    const centroIds = await centrosDelUsuario(userId)
    const current = await db.query(
      `SELECT id, estado, centro_aplicacion_id FROM carnet_vacunacion WHERE id = $1`,
      [req.params.id]
    )
    const row = current.rows[0]
    if (!row || !centroIds.includes(row.centro_aplicacion_id)) {
      res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada" } })
      return
    }
    if (row.estado !== "pendiente_verificacion") {
      res.status(409).json({ error: { code: "invalid_state", message: "La vacuna ya fue resuelta" } })
      return
    }

    await db.query(
      `UPDATE carnet_vacunacion
       SET estado = 'rechazada',
           validado_por = $1,
           fecha_validacion = NOW(),
           motivo_rechazo = $2
       WHERE id = $3`,
      [userId, motivo.trim(), req.params.id]
    )

    const fresh = await db.query(`${SELECT_BASE} WHERE cv.id = $1`, [req.params.id])
    res.json(toVacuna(fresh.rows[0]))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})
