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
  verificarEmpleadoSchema,
  registrarVacunaAplicadaSchema,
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
     cv.centro_aplicacion_id, cv.fecha_validacion, cv.lote,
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
    lote: row.lote,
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

function calcularEdadDetallada(fechaNacimiento: string | Date): string {
  const nacimiento = new Date(fechaNacimiento)
  const ahora = new Date()
  let years = ahora.getFullYear() - nacimiento.getFullYear()
  let months = ahora.getMonth() - nacimiento.getMonth()
  let days = ahora.getDate() - nacimiento.getDate()
  if (days < 0) {
    months -= 1
    days += new Date(ahora.getFullYear(), ahora.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  if (years >= 1) {
    return months > 0
      ? `${years} ${years === 1 ? "año" : "años"}, ${months} ${months === 1 ? "mes" : "meses"}`
      : `${years} ${years === 1 ? "año" : "años"}`
  }
  if (months >= 1) {
    return days > 0
      ? `${months} ${months === 1 ? "mes" : "meses"} y ${days} ${days === 1 ? "día" : "días"}`
      : `${months} ${months === 1 ? "mes" : "meses"}`
  }
  return `${days} ${days === 1 ? "día" : "días"}`
}

// Verifica que un código de empleado corresponda a personal de salud activo
// del centro actualmente activo. Se usa tanto para el paso de "verificación
// de identidad" como para firmar el registro final de una vacuna aplicada.
async function findEmpleadoActivo(codigoEmpleado: string, centroId: number) {
  const result = await db.query(
    `SELECT u.id, u.nombres, u.apellidos, ps.codigo_empleado,
            cs.id AS centro_id, cs.nombre AS centro_nombre, cs.codigo AS centro_codigo
     FROM usuarios u
     JOIN personal_salud ps ON ps.usuario_id = u.id
     JOIN centros_salud cs ON cs.id = ps.centro_salud_id
     WHERE ps.codigo_empleado = $1 AND ps.centro_salud_id = $2 AND u.activo = true`,
    [codigoEmpleado, centroId]
  )
  return result.rows[0] ?? null
}

function mapEmpleado(row: Record<string, unknown>) {
  return {
    id: row.id,
    nombres: row.nombres,
    apellidos: row.apellidos,
    codigoEmpleado: row.codigo_empleado,
    centro: { id: row.centro_id, nombre: row.centro_nombre, codigo: row.centro_codigo },
  }
}

vacunasRouter.post(
  "/verificar-empleado",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const parsed = verificarEmpleadoSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_body", message: "Datos inválidos", details: parsed.error.flatten() },
      })
      return
    }

    try {
      const empleado = await findEmpleadoActivo(parsed.data.codigoEmpleado, req.centroId!)
      if (!empleado) {
        res.status(404).json({
          error: { code: "not_found", message: "No encontramos personal activo con ese código en este centro" },
        })
        return
      }
      res.json(mapEmpleado(empleado))
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.get(
  "/buscar-infante",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : ""
    if (q.length < 2) {
      res.json({ items: [] })
      return
    }

    try {
      const result = await db.query(
        `SELECT i.id, i.numero_identidad, i.nombres, i.apellidos, i.fecha_nacimiento
         FROM infantes i
         JOIN infantes_centros ic ON ic.infante_id = i.id
         WHERE ic.centro_salud_id = $1 AND ic.estado = 'aceptada' AND i.activo = true
           AND (i.numero_identidad ILIKE $2 OR (i.nombres || ' ' || i.apellidos) ILIKE $2)
         ORDER BY i.nombres ASC, i.apellidos ASC
         LIMIT 10`,
        [req.centroId, `%${q}%`]
      )

      res.json({
        items: result.rows.map((row) => ({
          id: row.id,
          numeroIdentidad: row.numero_identidad,
          nombres: row.nombres,
          apellidos: row.apellidos,
          fechaNacimiento: row.fecha_nacimiento,
          edad: calcularEdadDetallada(row.fecha_nacimiento),
        })),
      })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.get(
  "/infante/:infanteId/pendientes",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const { infanteId } = req.params

    try {
      const vinculo = await db.query(
        `SELECT 1 FROM infantes_centros
         WHERE infante_id = $1 AND centro_salud_id = $2 AND estado = 'aceptada'`,
        [infanteId, req.centroId]
      )
      if (vinculo.rowCount === 0) {
        res.status(404).json({ error: { code: "not_found", message: "Infante no encontrado en este centro" } })
        return
      }

      const result = await db.query(
        `SELECT cv.id AS carnet_id, cv.vacuna_id, cv.numero_dosis, cv.estado, cv.fecha_programada,
                vc.nombre AS vacuna_nombre
         FROM carnet_vacunacion cv
         JOIN vacunas_catalogo vc ON vc.id = cv.vacuna_id
         WHERE cv.infante_id = $1 AND cv.estado IN ('no_aplicada', 'rechazada')
         ORDER BY cv.fecha_programada ASC NULLS LAST, cv.id ASC`,
        [infanteId]
      )

      res.json({
        items: result.rows.map((row) => ({
          carnetId: String(row.carnet_id),
          vacunaId: row.vacuna_id,
          vacunaNombre: row.vacuna_nombre,
          numeroDosis: row.numero_dosis,
          estado: row.estado,
          fechaProgramada: row.fecha_programada,
        })),
      })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
    }
  }
)

vacunasRouter.post(
  "/registrar",
  requireAuth,
  requireRole("personal_salud"),
  requireTenant,
  async (req: AuthRequest, res) => {
    const parsed = registrarVacunaAplicadaSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({
        error: { code: "invalid_body", message: "Datos inválidos", details: parsed.error.flatten() },
      })
      return
    }
    const { codigoEmpleado, carnetId, lote, fechaAplicacion } = parsed.data

    try {
      const empleado = await findEmpleadoActivo(codigoEmpleado, req.centroId!)
      if (!empleado) {
        res.status(401).json({
          error: { code: "unauthenticated", message: "Código de empleado inválido para este centro" },
        })
        return
      }

      const vinculado = await db.query(
        `SELECT 1
         FROM carnet_vacunacion cv
         JOIN infantes_centros ic ON ic.infante_id = cv.infante_id
         WHERE cv.id = $1 AND ic.centro_salud_id = $2 AND ic.estado = 'aceptada'`,
        [carnetId, req.centroId]
      )
      if (vinculado.rowCount === 0) {
        res.status(404).json({ error: { code: "not_found", message: "Vacuna no encontrada en este centro" } })
        return
      }

      const updateResult = await db.query(
        `UPDATE carnet_vacunacion
         SET estado = 'pendiente_verificacion',
             fecha_aplicada = $1,
             lote = $2,
             registrado_por = $3,
             centro_aplicacion_id = $4,
             motivo_rechazo = NULL
         WHERE id = $5 AND estado IN ('no_aplicada', 'rechazada')
         RETURNING id`,
        [fechaAplicacion, lote, empleado.id, req.centroId, carnetId]
      )

      if (updateResult.rows.length === 0) {
        res.status(409).json({
          error: { code: "invalid_state", message: "Esta vacuna ya fue registrada por alguien más" },
        })
        return
      }

      const result = await db.query(`${VACUNA_SELECT} WHERE cv.id = $1`, [carnetId])
      res.status(201).json(mapRowToVacuna(result.rows[0]))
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
