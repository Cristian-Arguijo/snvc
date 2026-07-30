import { Router } from "express"
import { createHash, randomBytes } from "crypto"
import { db } from "../db/client"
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
    const jwt = require("jsonwebtoken")
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    return payload.userId
  } catch {
    return null
  }
}

// GET /api/padres/me/hijos
pacientesRouter.get("/me/hijos", async (req, res) => {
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
