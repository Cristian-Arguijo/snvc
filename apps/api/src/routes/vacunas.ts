import { Router } from "express"
import { createHash } from "crypto"
import { db } from "../db/client"
import { requireAuth, requireRole, type AuthRequest } from "../middleware/auth"
import { requireTenant } from "../middleware/tenant"
import {
  vacunasFilterSchema,
  historialFilterSchema,
  verificarVacunaSchema,
  rechazarVacunaSchema,
  verificarDelegacionSchema,
} from "@sncv/shared"

export const vacunasRouter = Router()

// POST /api/vacunas/delegaciones/verificar
// El escaneo confirma la autorización y consume el código para impedir reusos.
vacunasRouter.post(
  "/delegaciones/verificar",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const parsed = verificarDelegacionSchema.safeParse({ qrPayload: req.body?.qr_payload })
    if (!parsed.success) {
      res.status(400).json({ error: { code: "invalid_qr", message: "El código QR no tiene un formato válido" } })
      return
    }

    const token = parsed.data.qrPayload.split(":").at(-1)!
    const tokenHash = createHash("sha256").update(token).digest("hex")

    try {
      const result = await db.query(
        `UPDATE delegaciones_qr d
         SET usado = true
         FROM infantes i, usuarios t
         WHERE d.infante_id = i.id
           AND t.id = d.tutor_id
           AND d.qr_token_hash = $1
           AND d.usado = false
           AND d.expira_en > NOW()
         RETURNING d.id, d.expira_en, i.id AS infante_id, i.nombres AS infante_nombres,
                   i.apellidos AS infante_apellidos, i.numero_identidad AS infante_numero_identidad,
                   t.nombres AS tutor_nombres, t.apellidos AS tutor_apellidos`,
        [tokenHash],
      )
      const delegation = result.rows[0]
      if (!delegation) {
        res.status(404).json({
          error: { code: "invalid_or_expired_qr", message: "El código ya fue usado, venció o no existe" },
        })
        return
      }

      res.json({
        delegation: {
          id: delegation.id,
          expiresAt: delegation.expira_en,
          infante: {
            id: delegation.infante_id,
            nombres: delegation.infante_nombres,
            apellidos: delegation.infante_apellidos,
            numeroIdentidad: delegation.infante_numero_identidad,
          },
          tutor: `${delegation.tutor_nombres} ${delegation.tutor_apellidos}`,
        },
      })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "No se pudo verificar la delegación" } })
    }
  },
)

const VACUNA_SELECT = `
  SELECT
     cv.id, cv.vacuna_id, cv.numero_dosis, cv.estado,
     cv.fecha_programada, cv.fecha_aplicada, cv.fecha_proxima_dosis,
     cv.motivo_rechazo, cv.observaciones, cv.municipio_aplicacion_id,
     cv.centro_aplicacion_id, cv.fecha_validacion,
     vc.nombre AS vacuna_nombre,
     i.id AS infante_id, i.numero_identidad AS infante_numero_identidad,
     i.nombres AS infante_nombres, i.apellidos AS infante_apellidos,
     i.fecha_nacimiento AS infante_fecha_nacimiento, i.sexo AS infante_sexo,
     ureg.id AS registrado_por_id, ureg.nombres AS registrado_por_nombres,
     ureg.apellidos AS registrado_por_apellidos, psreg.codigo_empleado AS registrado_por_codigo,
     uval.id AS validado_por_id, uval.nombres AS validado_por_nombres,
     uval.apellidos AS validado_por_apellidos, psval.codigo_empleado AS validado_por_codigo,
     cs.id AS centro_id, cs.nombre AS centro_nombre, cs.codigo AS centro_codigo
   FROM carnet_vacunacion cv
   JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
   JOIN infantes i ON i.id = cv.infante_id
   LEFT JOIN usuarios ureg ON ureg.id = cv.registrado_por
   LEFT JOIN personal_salud psreg ON psreg.usuario_id = ureg.id
   LEFT JOIN usuarios uval ON uval.id = cv.validado_por
   LEFT JOIN personal_salud psval ON psval.usuario_id = uval.id
   LEFT JOIN centros_salud cs ON cs.id = cv.centro_aplicacion_id
`

function mapRowToVacuna(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    vacunaId: row.vacuna_id,
    vacunaNombre: row.vacuna_nombre,
    numeroDosis: row.numero_dosis,
    estado: row.estado,
    fechaProgramada: row.fecha_programada,
    fechaAplicada: row.fecha_aplicada,
    fechaProximaDosis: row.fecha_proxima_dosis,
    motivoRechazo: row.motivo_rechazo,
    observaciones: row.observaciones,
    municipioAplicacionId: row.municipio_aplicacion_id,
    centroAplicacionId: row.centro_aplicacion_id,
    fechaValidacion: row.fecha_validacion,
    infante: {
      id: row.infante_id,
      numeroIdentidad: row.infante_numero_identidad,
      nombres: row.infante_nombres,
      apellidos: row.infante_apellidos,
      fechaNacimiento: row.infante_fecha_nacimiento,
      sexo: row.infante_sexo,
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

vacunasRouter.get(
  "/",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const parsed = vacunasFilterSchema.safeParse(req.query)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_query", message: "Filtros inválidos", details: parsed.error.flatten() },
      })
      return
    }

    const { estado, vacunaNombre, desde, hasta, cursor, limit } = parsed.data
    const cursorId = cursor ? Number(cursor) : null
    if (cursor && Number.isNaN(cursorId)) {
      res.status(400).json({ error: { code: "invalid_cursor", message: "Cursor inválido" } })
      return
    }

    try {
      const baseParams: unknown[] = [req.centroId, estado]
      const conditions = ["cv.centro_aplicacion_id = $1", "cv.estado = $2"]

      if (vacunaNombre) {
        baseParams.push(vacunaNombre)
        conditions.push(`vc.nombre = $${baseParams.length}`)
      }
      if (desde) {
        baseParams.push(desde)
        conditions.push(`cv.fecha_aplicada >= $${baseParams.length}`)
      }
      if (hasta) {
        baseParams.push(hasta)
        conditions.push(`cv.fecha_aplicada <= $${baseParams.length}`)
      }

      const whereClause = conditions.join(" AND ")

      const countResult = await db.query(
        `SELECT COUNT(*) FROM carnet_vacunacion cv
         JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
         WHERE ${whereClause}`,
        baseParams
      )
      const total = Number(countResult.rows[0].count)

      const pageParams = [...baseParams]
      let cursorClause = ""
      if (cursorId !== null) {
        pageParams.push(cursorId)
        cursorClause = `AND cv.id > $${pageParams.length}`
      }
      pageParams.push(limit + 1)
      const limitParam = pageParams.length

      const dataResult = await db.query(
        `${VACUNA_SELECT} WHERE ${whereClause} ${cursorClause}
         ORDER BY cv.id ASC
         LIMIT $${limitParam}`,
        pageParams
      )

      const hasMore = dataResult.rows.length > limit
      const pageRows = hasMore ? dataResult.rows.slice(0, limit) : dataResult.rows
      const nextCursor = hasMore ? String(pageRows[pageRows.length - 1]!.id) : null

      res.json({ items: pageRows.map(mapRowToVacuna), nextCursor, total })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.get(
  "/historial",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const parsed = historialFilterSchema.safeParse(req.query)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_query", message: "Filtros inválidos", details: parsed.error.flatten() },
      })
      return
    }

    const { resultado, desde, hasta, cursor, limit } = parsed.data
    const cursorId = cursor ? Number(cursor) : null
    if (cursor && Number.isNaN(cursorId)) {
      res.status(400).json({ error: { code: "invalid_cursor", message: "Cursor inválido" } })
      return
    }

    try {
      const baseParams: unknown[] = [req.centroId, resultado]
      const conditions = ["cv.centro_aplicacion_id = $1", "cv.estado = $2"]

      if (desde) {
        baseParams.push(desde)
        conditions.push(`cv.fecha_validacion >= $${baseParams.length}::date`)
      }
      if (hasta) {
        baseParams.push(hasta)
        conditions.push(`cv.fecha_validacion < $${baseParams.length}::date + INTERVAL '1 day'`)
      }

      const whereClause = conditions.join(" AND ")

      const countResult = await db.query(
        `SELECT COUNT(*) FROM carnet_vacunacion cv WHERE ${whereClause}`,
        baseParams
      )
      const total = Number(countResult.rows[0].count)

      const pageParams = [...baseParams]
      let cursorClause = ""
      if (cursorId !== null) {
        pageParams.push(cursorId)
        cursorClause = `AND cv.id < $${pageParams.length}`
      }
      pageParams.push(limit + 1)
      const limitParam = pageParams.length

      const dataResult = await db.query(
        `${VACUNA_SELECT} WHERE ${whereClause} ${cursorClause}
         ORDER BY cv.id DESC
         LIMIT $${limitParam}`,
        pageParams
      )

      const hasMore = dataResult.rows.length > limit
      const pageRows = hasMore ? dataResult.rows.slice(0, limit) : dataResult.rows
      const nextCursor = hasMore ? String(pageRows[pageRows.length - 1]!.id) : null

      res.json({ items: pageRows.map(mapRowToVacuna), nextCursor, total })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.get(
  "/:id",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
      res.status(400).json({ error: { code: "invalid_id", message: "Id inválido" } })
      return
    }

    try {
      const result = await db.query(
        `${VACUNA_SELECT} WHERE cv.id = $1 AND cv.centro_aplicacion_id = $2`,
        [id, req.centroId]
      )

      if (result.rows.length === 0) {
        res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada" } })
        return
      }

      res.json(mapRowToVacuna(result.rows[0]))
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

async function resolveVacunaOrError(id: number, centroId: number, res: import("express").Response) {
  const existing = await db.query(
    `SELECT id, estado FROM carnet_vacunacion WHERE id = $1 AND centro_aplicacion_id = $2`,
    [id, centroId]
  )
  if (existing.rows.length === 0) {
    res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada" } })
    return null
  }
  if (existing.rows[0].estado !== "pendiente_verificacion") {
    res.status(409).json({
      error: { code: "invalid_state", message: "La vacuna ya no está pendiente de verificación" },
    })
    return null
  }
  return existing.rows[0]
}

vacunasRouter.post(
  "/:id/verificar",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
      res.status(400).json({ error: { code: "invalid_id", message: "Id inválido" } })
      return
    }

    const parsed = verificarVacunaSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_body", message: "Datos inválidos", details: parsed.error.flatten() },
      })
      return
    }

    try {
      const updateResult = await db.query(
        `UPDATE carnet_vacunacion
         SET estado = 'aplicada',
             validado_por = $1,
             fecha_validacion = NOW(),
             observaciones = CASE
               WHEN $2::text IS NULL THEN observaciones
               WHEN observaciones IS NULL OR observaciones = '' THEN $2
               ELSE observaciones || ' | Nota validación: ' || $2
             END
         WHERE id = $3 AND centro_aplicacion_id = $4 AND estado = 'pendiente_verificacion'
         RETURNING id`,
        [req.userId, parsed.data.nota ?? null, id, req.centroId]
      )

      if (updateResult.rows.length === 0) {
        const conflict = await resolveVacunaOrError(id, req.centroId!, res)
        if (!conflict) return
      }

      const result = await db.query(`${VACUNA_SELECT} WHERE cv.id = $1`, [id])
      res.json(mapRowToVacuna(result.rows[0]))
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.post(
  "/:id/rechazar",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
      res.status(400).json({ error: { code: "invalid_id", message: "Id inválido" } })
      return
    }

    const parsed = rechazarVacunaSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_body", message: "Datos inválidos", details: parsed.error.flatten() },
      })
      return
    }

    try {
      const updateResult = await db.query(
        `UPDATE carnet_vacunacion
         SET estado = 'rechazada',
             validado_por = $1,
             fecha_validacion = NOW(),
             motivo_rechazo = $2
         WHERE id = $3 AND centro_aplicacion_id = $4 AND estado = 'pendiente_verificacion'
         RETURNING id`,
        [req.userId, parsed.data.motivo, id, req.centroId]
      )

      if (updateResult.rows.length === 0) {
        const conflict = await resolveVacunaOrError(id, req.centroId!, res)
        if (!conflict) return
      }

      const result = await db.query(`${VACUNA_SELECT} WHERE cv.id = $1`, [id])
      res.json(mapRowToVacuna(result.rows[0]))
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)
