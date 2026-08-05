import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"
import "./db/client"
import { authRouter } from "./routes/auth"
import { tenantsRouter } from "./routes/tenants"
import { pacientesRouter } from "./routes/pacientes"
import { centrosRouter } from "./routes/centros"
import { adminRouter } from "./routes/admin"
import { vacunasRouter } from "./routes/vacunas"
import cookieParser from "cookie-parser"
import { vacunasRouter } from "./routes/vacunas"
dotenv.config()

const app = express()
app.use(cookieParser())
const PORT = process.env.PORT ?? 3001

app.use(helmet())
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}))
app.use(express.json())
app.use("/api/auth", authRouter)
app.use("/api/me", tenantsRouter)
app.use("/api/padres", pacientesRouter)
app.use("/api/centros", centrosRouter)
app.use("/api/admin", adminRouter)
app.use("/api/vacunas", vacunasRouter)

app.use("/api/vacunas", vacunasRouter)

// Health check — para verificar que el backend responde
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`API en http://localhost:${PORT}`)
})
