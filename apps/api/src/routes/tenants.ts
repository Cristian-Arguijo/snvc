import { Router } from "express"
import { db } from "../db/client"

export const tenantsRouter = Router()

// GET /api/me/centros
tenantsRouter.get("/centros", async (req, res) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: { code: "unauthenticated" } })
    return
  }

  try {
    const token = auth.replace("Bearer ", "")
    const jwt = await import("jsonwebtoken")
    const payload = jwt.default.verify(token, process.env.JWT_SECRET!) as { userId: string }

    const result = await db.query(
      `SELECT cs.id, cs.nombre, cs.codigo, cs.tipo, cs.direccion, cs.telefono,
              cs.municipio_id, cs.activo, cs.creado_en
       FROM usuarios_centros uc
       JOIN centros_salud cs ON cs.id = uc.centro_salud_id
       WHERE uc.usuario_id = $1 AND uc.activo = true`,
      [payload.userId]
    )

    res.json({
      items: result.rows.map(c => ({
        id: c.id,
        tenantId: String(c.id),
        nombre: c.nombre,
        codigo: c.codigo,
        tipo: c.tipo,
        direccion: c.direccion,
        telefono: c.telefono,
        municipioId: c.municipio_id,
        activo: c.activo,
        creadoEn: c.creado_en,
      })),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})