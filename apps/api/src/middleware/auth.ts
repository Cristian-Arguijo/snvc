import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { db } from "../db/client";

export interface AuthRequest extends Request {
  userId?: string
  userRol?: string
  centroId?: number
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: { code: "unauthenticated", message: "Sin sesión" } })
    return
  }
  try {
    const token = auth.replace("Bearer ", "")
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string
      rol: string
      sessionId: string
    }
    const session = await db.query(
      `
      SELECT *
      FROM sesiones
      WHERE id=$1
      AND usuario_id=$2
      AND expira_en > NOW()
      `,
      [
          payload.sessionId,
          payload.userId
      ]);
      
      if (session.rows.length === 0) {
        res.status(401).json({
          error: {
            code: "session_invalid",
            message: "La sesión ya no es válida"
          }
        });
        return;
      }
    req.userId = payload.userId
    req.userRol = payload.rol
    next()
  } catch {
    res.status(401).json({ error: { code: "unauthenticated", message: "Token inválido" } })
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRol || !roles.includes(req.userRol)) {
      res.status(403).json({ error: { code: "forbidden_role", message: "Rol no autorizado" } })
      return
    }
    next()
  }
}