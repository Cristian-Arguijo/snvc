import type { Response, NextFunction } from "express"
import { db } from "../db/client"
import type { AuthRequest } from "./auth"

export async function requireTenant(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers["x-centro-id"]
  const raw = Array.isArray(header) ? header[0] : header
  const centroId = raw ? Number(raw) : NaN

  if (!raw || Number.isNaN(centroId)) {
    res.status(400).json({ error: { code: "missing_tenant", message: "Falta el centro activo" } })
    return
  }

  try {
    const result = await db.query(
      `SELECT 1 FROM usuarios_centros
       WHERE usuario_id = $1 AND centro_salud_id = $2 AND activo = true`,
      [req.userId, centroId]
    )

    if (result.rows.length === 0) {
      res.status(403).json({ error: { code: "forbidden_tenant", message: "Sin acceso a este centro" } })
      return
    }

    req.centroId = centroId
    next()
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
}