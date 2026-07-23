import { Router } from "express"
import { db } from "../db/client"
import { requireAuth, requireRole, type AuthRequest } from "../middleware/auth"
import { requireTenant } from "../middleware/tenant"
import { vacunasFilterSchema } from "@sncv/shared"

export const vacunasRouter = Router()

vacunasRouter.get(
  "/",
  requireAuth,
  requireRole("personal_validacion"),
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
        `SELECT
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
         WHERE ${whereClause} ${cursorClause}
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