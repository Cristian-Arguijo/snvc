// apps/api/src/db/client.ts
import { Pool } from "pg"
import dotenv from "dotenv"
dotenv.config()

export const db = new Pool({
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME ?? "Sistema_Hospitalario",
  user: process.env.DB_USER ?? "postgres",
  password: process.env.DB_PASSWORD,
  max: 10,
})

// Verificar conexión al iniciar
db.connect()
  .then(client => {
    console.log("PostgreSQL conectado")
    client.release()
  })
  .catch(err => {
    console.error("Error conectando a PostgreSQL:", err.message)
    process.exit(1)
  })