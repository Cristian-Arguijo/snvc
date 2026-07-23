import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"

export interface AuthRequest extends Request {
  userId?: string
  userRol?: string
  centroId?: number
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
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