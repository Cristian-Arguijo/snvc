import { Router } from "express"
import { db } from "../db/client"

export const centrosRouter = Router()

// GET /api/centros - listado público de centros activos
centrosRouter.get("/", async (_req, res) => {
  try {
    const result = await db.query(
      `SELECT id, nombre, codigo, tipo, direccion, telefono, municipio_id
       FROM centros_salud
       WHERE activo = true
       ORDER BY nombre ASC`
    )

    res.json({
      items: result.rows.map((c) => ({
        id: c.id,
        nombre: c.nombre,
        codigo: c.codigo,
        tipo: c.tipo,
        direccion: c.direccion,
        telefono: c.telefono,
        municipioId: c.municipio_id,
      })),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})