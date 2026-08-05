import { Router } from "express"
import { createHash, randomBytes } from "crypto"
import jwt from "jsonwebtoken"
import { db } from "../db/client"
import { requireAuth } from "../middleware/auth.js"
import { crearDelegacionSchema } from "@sncv/shared"

export const pacientesRouter = Router()

// Helper: calcular edad en formato legible
function calcularEdad(fechaNacimiento: string | Date): string {
  const nacimiento = new Date(fechaNacimiento)
  const hoy = new Date()
  let años = hoy.getFullYear() - nacimiento.getFullYear()
  const cumple = new Date(hoy.getFullYear(), nacimiento.getMonth(), nacimiento.getDate())
  if (hoy < cumple) años -= 1

  if (años >= 1) {
    return `${años} ${años === 1 ? "año" : "años"}`
  }
  const meses = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + (hoy.getMonth() - nacimiento.getMonth())
  return `${meses} ${meses === 1 ? "mes" : "meses"}`
}

// Middleware de autenticación
function authedUserId(req: import("express").Request): string | null {
  const auth = req.headers.authorization
  if (!auth?.startsWith("Bearer ")) return null
  try {
    const token = auth.replace("Bearer ", "")
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    return payload.userId
  } catch {
    return null
  }
}

// GET /api/padres/me/hijos
pacientesRouter.get("/me/hijos", requireAuth, async (req, res) => {
  const userId = authedUserId(req)
  if (!userId) {
    res.status(401).json({ error: { code: "unauthenticated", message: "Sin sesión" } })
    return
  }

  // Verificar que el usuario es un padre
  const userResult = await db.query(
    `SELECT rol FROM usuarios WHERE id = $1 AND activo = true`,
    [userId]
  )
  const user = userResult.rows[0]
  if (!user || user.rol !== "padre_encargado") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo padres" } })
    return
  }

  try {
    // Query principal: hijos del padre con info del centro y estado del esquema
    const result = await db.query(
      `SELECT
         i.id,
         i.numero_identidad,
         i.nombres,
         i.apellidos,
         i.fecha_nacimiento,
         cs.nombre AS centro_nombre,
         EXISTS (
           SELECT 1 FROM carnet_vacunacion cv
           WHERE cv.infante_id = i.id
             AND cv.estado = 'no_aplicada'
             AND cv.fecha_programada < CURRENT_DATE
         ) AS tiene_vencidas,
         EXISTS (
           SELECT 1 FROM carnet_vacunacion cv
           WHERE cv.infante_id = i.id
             AND cv.estado = 'no_aplicada'
             AND cv.fecha_programada >= CURRENT_DATE
         ) AS tiene_pendientes
       FROM tutores_infante ti
       JOIN infantes i ON i.id = ti.infante_id
       LEFT JOIN infantes_centros ic ON ic.infante_id = i.id AND ic.estado = 'aceptada'
       LEFT JOIN centros_salud cs ON cs.id = ic.centro_salud_id
       WHERE ti.usuario_id = $1
         AND i.activo = true
       ORDER BY i.nombres ASC, i.apellidos ASC`,
      [userId]
    )

    const hijos = result.rows.map((row) => {
      // Determinar estado del esquema
      let estadoEsquema: "al_dia" | "pendiente" | "atrasado"
      if (row.tiene_vencidas) {
        estadoEsquema = "atrasado"
      } else if (row.tiene_pendientes) {
        estadoEsquema = "pendiente"
      } else {
        estadoEsquema = "al_dia"
      }

      return {
        id: row.id,
        numeroIdentidad: row.numero_identidad,
        nombres: row.nombres,
        apellidos: row.apellidos,
        fechaNacimiento: row.fecha_nacimiento,
        edad: calcularEdad(row.fecha_nacimiento),
        centroNombre: row.centro_nombre ?? "Sin centro asignado",
        estadoEsquema,
      }
    })

    res.json({ hijos })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// GET /api/padres/me/hijos/:id/esquema
pacientesRouter.get("/me/hijos/:id/esquema", async (req, res) => {
  const userId = authedUserId(req)
  if (!userId) {
    res.status(401).json({ error: { code: "unauthenticated", message: "Sin sesión" } })
    return
  }

  // Verificar que el usuario es un padre
  const userResult = await db.query(
    `SELECT rol FROM usuarios WHERE id = $1 AND activo = true`,
    [userId]
  )
  const user = userResult.rows[0]
  if (!user || user.rol !== "padre_encargado") {
    res.status(403).json({ error: { code: "forbidden_role", message: "Solo padres" } })
    return
  }

  const hijoId = req.params.id

  try {
    // Validar relación tutor-hijo
    const tutorResult = await db.query(
      `SELECT 1 FROM tutores_infante WHERE usuario_id = $1 AND infante_id = $2`,
      [userId, hijoId]
    )

    if (tutorResult.rows.length === 0) {
      res.status(404).json({ error: { code: "not_found", message: "Hijo no encontrado o no autorizado" } })
      return
    }

    // 1. Obtener vacunas pendientes
    const pendientesResult = await db.query(
      `SELECT cv.id, vc.nombre, cv.fecha_programada as fecha_recomendada, cv.estado
       FROM carnet_vacunacion cv
       JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
       WHERE cv.infante_id = $1 AND cv.estado IN ('no_aplicada', 'pendiente_verificacion', 'rechazada')
       ORDER BY cv.fecha_programada ASC`,
      [hijoId]
    )

    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    const pendientes = pendientesResult.rows.map(row => {
      let estadoUI: string = "pendiente"
      if (row.estado === "rechazada") {
        estadoUI = "rechazada"
      } else if (row.estado === "pendiente_verificacion") {
        estadoUI = "pendiente_verificacion"
      } else if (row.estado === "no_aplicada") {
        const fechaProg = new Date(row.fecha_recomendada)
        fechaProg.setHours(0, 0, 0, 0)

        if (fechaProg < hoy) {
          estadoUI = "vencida"
        } else if (fechaProg.getTime() - hoy.getTime() <= 15 * 24 * 60 * 60 * 1000) {
          estadoUI = "proxima"
        } else {
          estadoUI = "pendiente"
        }
      }

      return {
        id: String(row.id),
        nombre: row.nombre,
        fecha_recomendada: row.fecha_recomendada,
        estado: estadoUI,
      }
    })

    // 2. Obtener vacunas aplicadas
    const aplicadasResult = await db.query(
      `SELECT cv.id, vc.nombre, cv.fecha_aplicada, cs.nombre AS tenant_nombre
       FROM carnet_vacunacion cv
       JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
       LEFT JOIN centros_salud cs ON cs.id = cv.centro_aplicacion_id
       WHERE cv.infante_id = $1 AND cv.estado = 'aplicada'
       ORDER BY cv.fecha_aplicada DESC`,
      [hijoId]
    )

    const aplicadas = aplicadasResult.rows.map(row => ({
      id: String(row.id),
      nombre: row.nombre,
      fecha_aplicacion: row.fecha_aplicada,
      tenant_nombre: row.tenant_nombre ?? "Centro Desconocido",
    }))

    // 3. Obtener vacunas próximas (programadas a futuro no aplicadas)
    const proximasResult = await db.query(
      `SELECT cv.id, vc.nombre, cv.fecha_programada AS fecha_estimada
       FROM carnet_vacunacion cv
       JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
       WHERE cv.infante_id = $1 AND cv.estado = 'no_aplicada' AND cv.fecha_programada >= CURRENT_DATE
       ORDER BY cv.fecha_programada ASC`,
      [hijoId]
    )

    const proximas = proximasResult.rows.map(row => ({
      id: String(row.id),
      nombre: row.nombre,
      fecha_estimada: row.fecha_estimada,
    }))

    res.json({
      pendientes,
      aplicadas,
      proximas,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})


// POST /api/padres/me/delegacion
// Crea una autorización temporal para que un tercero acompañe al menor.
// El QR contiene únicamente un token opaco; los datos del menor se consultan
// de forma segura cuando el personal de salud lo valida.
pacientesRouter.post("/me/delegacion", async (req, res) => {
  const userId = authedUserId(req)
  if (!userId) {
    res.status(401).json({ error: { code: "unauthenticated", message: "Sin sesión" } })
    return
  }

  const parsed = crearDelegacionSchema.safeParse({
    infanteId: req.body?.hijo_id,
    motivo: req.body?.motivo,
  })
  if (!parsed.success) {
    res.status(400).json({ error: { code: "invalid_input", message: "El menor seleccionado no es válido" } })
    return
  }

  try {
    const tutorResult = await db.query(
      `SELECT 1
       FROM usuarios u
       JOIN tutores_infante ti ON ti.usuario_id = u.id
       JOIN infantes i ON i.id = ti.infante_id
       WHERE u.id = $1
         AND u.rol = 'padre_encargado'
         AND u.activo = true
         AND i.id = $2
         AND i.activo = true`,
      [userId, parsed.data.infanteId],
    )
    if (tutorResult.rowCount === 0) {
      res.status(403).json({ error: { code: "forbidden", message: "No puedes delegar para este menor" } })
      return
    }

    //Creacion del token de QR de delegación
    const token = randomBytes(32).toString("base64url")
    const tokenHash = createHash("sha256").update(token).digest("hex")
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // Solo debe existir una autorización activa por tutor y menor.
    await db.query(
      `UPDATE delegaciones_qr
       SET usado = true
       WHERE tutor_id = $1 AND infante_id = $2 AND usado = false AND expira_en > NOW()`,
      [userId, parsed.data.infanteId],
    )

    const result = await db.query(
      `INSERT INTO delegaciones_qr (tutor_id, infante_id, qr_token_hash, expira_en)
       VALUES ($1, $2, $3, $4)
       RETURNING id, expira_en`,
      [userId, parsed.data.infanteId, tokenHash, expiresAt],
    )
    const delegation = result.rows[0]
    res.status(201).json({
      id: delegation.id,
      qr_payload: `SNCV-DELEGACION:v1:${token}`,
      expires_at: delegation.expira_en,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "No se pudo generar la delegación" } })
  }
})
