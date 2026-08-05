import { Router } from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { registerStep1Schema } from "@sncv/shared"
import { db } from "../db/client"

export const authRouter = Router()

// POST /api/auth/login
authRouter.post("/login", async (req, res) => {
  try {
    const { tipo, numeroIdentidad, codigoEmpleado, centroSaludId, password } = req.body

    let user: Record<string, unknown> | null = null

    if (tipo === "identidad") {
      // Login padre
      const result = await db.query(
        `SELECT u.id, u.numero_identidad, u.nombres, u.apellidos,
                u.rol, u.activo, u.contrasena_hash
         FROM usuarios u
         WHERE u.numero_identidad = $1
           AND u.rol = 'padre_encargado'
           AND u.activo = true`,
        [numeroIdentidad]
      )
      user = result.rows[0] ?? null

    } else if (tipo === "empleado") {
      // Login personal
      const result = await db.query(
        `SELECT u.id, u.numero_identidad, u.nombres, u.apellidos,
                u.rol, u.activo, u.contrasena_hash,
                ps.codigo_empleado, ps.centro_salud_id
         FROM usuarios u
         JOIN personal_salud ps ON ps.usuario_id = u.id
         WHERE ps.codigo_empleado = $1
           AND ps.centro_salud_id = $2
           AND u.activo = true`,
        [codigoEmpleado, centroSaludId]
      )
      user = result.rows[0] ?? null
    }

    if (!user) {
      res.status(401).json({
        error: { code: "unauthenticated", message: "Credenciales inválidas" }
      })
      return
    }

    // Verificar contraseña
    const valid = await bcrypt.compare(password, user.contrasena_hash as string)
    if (!valid) {
      res.status(401).json({
        error: { code: "unauthenticated", message: "Credenciales inválidas" }
      })
      return
    }

    //Registro en la tabla sesion

    

    // Obtener centros del usuario
    const centrosResult = await db.query(
      `SELECT cs.id, cs.nombre, cs.codigo, uc.activo
       FROM usuarios_centros uc
       JOIN centros_salud cs ON cs.id = uc.centro_salud_id
       WHERE uc.usuario_id = $1 AND uc.activo = true`,
      [user.id]
    )

    
    // Generar refresh token
  const refreshToken = jwt.sign(
    {
      userId: user.id,
      type: "refresh",
    },
    process.env.JWT_SECRET!,
    {
      expiresIn: "7d",
    }
  );

  // Guardar hash del refresh token
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

  // Registrar sesión
  const sessionResult = await db.query(
    `
    INSERT INTO sesiones
    (
        usuario_id,
        token_hash,
        ip_address,
        user_agent,
        expira_en
    )
    VALUES
    (
        $1,
        $2,
        $3,
        $4,
        NOW() + INTERVAL '7 days'
    )
    RETURNING id
    `,
    [
      user.id,
      refreshTokenHash,
      req.ip,
      req.headers["user-agent"] ?? "",
    ]
  );

  // Access Token
  const token = jwt.sign(
    {
      userId: user.id,
      rol: user.rol,
      sessionId: sessionResult.rows[0].id,
    },
    process.env.JWT_SECRET!,
    {
      expiresIn: "1h",
    }
  );

    res.cookie("sncv_refresh", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({
      token,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      user: {
        id: user.id,
        numeroIdentidad: user.numero_identidad,
        nombres: user.nombres,
        apellidos: user.apellidos,
        rol: user.rol,
        codigoEmpleado: user.codigo_empleado ?? null,
        centros: centrosResult.rows.map(c => ({
          centroSaludId: c.id,
          nombre: c.nombre,
          codigo: c.codigo,
          activo: c.activo,
        }))
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// GET /api/auth/me
authRouter.get("/me", async (req, res) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: { code: "unauthenticated" } })
    return
  }
  try {
    const token = auth.replace("Bearer ", "")
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }

    const result = await db.query(
      `SELECT u.id, u.numero_identidad, u.nombres, u.apellidos, u.rol
       FROM usuarios u WHERE u.id = $1`,
      [payload.userId]
    )
    const user = result.rows[0]
    if (!user) {
      res.status(404).json({ error: { code: "not_found" } })
      return
    }

    const centrosResult = await db.query(
      `SELECT cs.id, cs.nombre, cs.codigo, uc.activo
       FROM usuarios_centros uc
       JOIN centros_salud cs ON cs.id = uc.centro_salud_id
       WHERE uc.usuario_id = $1 AND uc.activo = true`,
      [user.id]
    )

    res.json({
      user: {
        id: user.id,
        numeroIdentidad: user.numero_identidad,
        nombres: user.nombres,
        apellidos: user.apellidos,
        rol: user.rol,
        centros: centrosResult.rows.map(c => ({
          centroSaludId: c.id,
          nombre: c.nombre,
          codigo: c.codigo,
          activo: c.activo,
        }))
      }
    })
  } catch {
    res.status(401).json({ error: { code: "unauthenticated" } })
  }
})

// POST /api/auth/register
authRouter.post("/register", async (req, res) => {
  try {
    const {
      numeroIdentidad, nombres, apellidos, codigoArea, telefono, password, rol, centroId,
      sexo, fechaNacimiento
    } = req.body

    // Validar que solo se registre como padre
    if (rol !== "padre_encargado") {
      res.status(403).json({
        error: { code: "forbidden_role", message: "Solo se permite el registro de padres" }
      })
      return
    }

    const datosPersonales = registerStep1Schema.safeParse({
      numeroIdentidad,
      nombres,
      apellidos,
      codigoArea,
      telefono,
      sexo,
      fechaNacimiento,
    })
    if (!datosPersonales.success) {
      res.status(400).json({
        error: {
          code: "invalid_registration_data",
          message: datosPersonales.error.issues[0]?.message ?? "Datos de registro inválidos",
        },
      })
      return
    }

    const telefonoCompleto = `${codigoArea} ${telefono}`

    // Verificar que el número de identidad no exista
    const existe = await db.query(
      `SELECT id FROM usuarios WHERE numero_identidad = $1`,
      [numeroIdentidad]
    )
    if (existe.rows[0]) {
      res.status(409).json({
        error: { code: "duplicate", message: "Número de identidad ya registrado" }
      })
      return
    }

    // Crear usuario inactivo (se activa tras OTP)
    const hash = await bcrypt.hash(password, 10)
    const result = await db.query(
      `INSERT INTO usuarios (numero_identidad, nombres, apellidos, sexo, fecha_nacimiento,
                             telefono, rol, contrasena_hash, activo)
       VALUES ($1, $2, $3, $6, $7, $4, 'padre_encargado', $5, false)
       RETURNING id`,
      [numeroIdentidad, nombres, apellidos, telefonoCompleto, hash, sexo, fechaNacimiento]
    )

    const userId = result.rows[0].id

    // Generar OTP (6 dígitos) y guardar en otp_sms
    const codigo = Math.floor(100000 + Math.random() * 900000).toString()
    const codigoHash = await bcrypt.hash(codigo, 10)
    await db.query(
      `INSERT INTO otp_sms (usuario_id, codigo_hash, expira_en, usado, intentos, max_intentos)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes', false, 0, 5)`,
      [userId, codigoHash]
    )

    // En dev, loguear el código (en prod, enviar SMS)
    console.log(`📱 OTP para ${telefonoCompleto}: ${codigo}`)

    res.status(201).json({
      userId,
      otpSentTo: telefonoCompleto
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

authRouter.post("/verify-otp", async (req, res) => {
  try {
    const { code, userId } = req.body

    if (!code || !userId) {
      res.status(400).json({
        error: { code: "invalid_body", message: "Faltan datos" }
      })
      return
    }

    // Buscar OTP más reciente no usado
    const result = await db.query(
      `SELECT id, codigo_hash, intentos, max_intentos, expira_en
       FROM otp_sms
       WHERE usuario_id = $1 AND usado = false AND expira_en > NOW()
       ORDER BY expira_en DESC LIMIT 1`,
      [userId]
    )
    const otp = result.rows[0]

    if (!otp) {
      res.status(401).json({
        error: { code: "expired", message: "Código expirado o ya usado" }
      })
      return
    }

    if (otp.intentos >= otp.max_intentos) {
      res.status(429).json({
        error: { code: "too_many_attempts", message: "Demasiados intentos" }
      })
      return
    }

    const valid = await bcrypt.compare(code, otp.codigo_hash)
    if (!valid) {
      // Incrementar intentos
      await db.query(`UPDATE otp_sms SET intentos = intentos + 1 WHERE id = $1`, [otp.id])
      res.status(401).json({
        error: { code: "invalid_code", message: "Código inválido" }
      })
      return
    }

    // Marcar OTP como usado y activar usuario
    await db.query(`UPDATE otp_sms SET usado = true WHERE id = $1`, [otp.id])
    await db.query(`UPDATE usuarios SET activo = true WHERE id = $1`, [userId])

    // Crear sesión
    const userResult = await db.query(
      `SELECT id, numero_identidad, nombres, apellidos, rol
       FROM usuarios WHERE id = $1`,
      [userId]
    )
    const user = userResult.rows[0]

    const refreshToken = jwt.sign(
      {
        userId: user.id,
        type: "refresh",
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "7d",
      }
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    const sessionResult = await db.query(
      `
      INSERT INTO sesiones
      (
          usuario_id,
          token_hash,
          ip_address,
          user_agent,
          expira_en
      )
      VALUES
      (
          $1,
          $2,
          $3,
          $4,
          NOW() + INTERVAL '7 days'
      )
      RETURNING id
      `,
      [
        user.id,
        refreshTokenHash,
        req.ip,
        req.headers["user-agent"] ?? "",
      ]
    );
    const token = jwt.sign(
      {
        userId: user.id,
        rol: user.rol,
        sessionId: sessionResult.rows[0].id,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "1h",
      }
    );

    // Emitir cookie httpOnly
    res.cookie("sncv_refresh", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    const centrosResult = await db.query(
      `SELECT cs.id, cs.nombre, cs.codigo, uc.activo
   FROM usuarios_centros uc
   JOIN centros_salud cs ON cs.id = uc.centro_salud_id
   WHERE uc.usuario_id = $1 AND uc.activo = true`,
      [user.id]
    )

    res.json({
      token,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
      user: {
        id: user.id,
        numeroIdentidad: user.numero_identidad,
        nombres: user.nombres,
        apellidos: user.apellidos,
        rol: user.rol,
        centros: centrosResult.rows.map(c => ({
          centroSaludId: c.id,
          nombre: c.nombre,
          codigo: c.codigo,
          activo: c.activo,
        })),
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

authRouter.post("/refresh", async (req, res) => {
  try {
    // El backend lee la cookie del request (sncv_refresh)
    const refreshToken = req.cookies?.sncv_refresh

    if (!refreshToken) {
      res.status(401).json({
        error: { code: "no_refresh_token", message: "No hay sesión activa" }
      })
      return
    }

    // Verificar el refresh token
    let payload: {
        userId: string;
        sessionId: string;
        type?: string;
      }
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_SECRET!) as { userId: string; sessionId: string; type?: string }
    } catch {
      res.status(401).json({
        error: { code: "invalid_refresh_token", message: "Sesión expirada" }
      })
      return
    }

    // Verificar que el usuario existe y está activo
    const result = await db.query(
      `SELECT id, rol, activo FROM usuarios WHERE id = $1`,
      [payload.userId]
    )
    const user = result.rows[0]

    if (!user || !user.activo) {
      res.status(401).json({
        error: { code: "user_inactive", message: "Usuario inactivo o no existe" }
      })
      return
    }

    // Generar nuevo access token
    const newToken = jwt.sign(
      {
        userId: user.id,
        rol: user.rol,
        sessionId: payload.sessionId,
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: "1h",
      }
    );
    res.json({
      token: newToken,
      expiresAt: new Date(Date.now() + 3600_000).toISOString()
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// POST /api/auth/forgot-password
authRouter.post("/forgot-password", async (req, res) => {
  try {
    const { tipo, numeroIdentidad, codigoEmpleado, centroSaludId } = req.body

    let user: { id: string; telefono?: string } | null = null

    if (tipo === "identidad") {
      const result = await db.query(
        `SELECT id FROM usuarios
         WHERE numero_identidad = $1 AND rol = 'padre_encargado' AND activo = true`,
        [numeroIdentidad]
      )
      user = result.rows[0] ?? null
    } else if (tipo === "empleado") {
      const result = await db.query(
        `SELECT u.id FROM usuarios u
         JOIN personal_salud ps ON ps.usuario_id = u.id
         WHERE ps.codigo_empleado = $1 AND ps.centro_salud_id = $2 AND u.activo = true`,
        [codigoEmpleado, centroSaludId]
      )
      user = result.rows[0] ?? null
    }

    if (!user) {
      res.status(404).json({
        error: { code: "not_found", message: "No encontramos una cuenta con esos datos" }
      })
      return
    }

    const codigo = Math.floor(100000 + Math.random() * 900000).toString()
    const codigoHash = await bcrypt.hash(codigo, 10)
    await db.query(
      `INSERT INTO password_reset_tokens (usuario_id, codigo_hash, expira_en, usado, intentos, max_intentos)
       VALUES ($1, $2, NOW() + INTERVAL '15 minutes', false, 0, 5)`,
      [user.id, codigoHash]
    )

    // En dev, se loguea el código en vez de enviarlo por correo/SMS.
    console.log(`🔑 Código de recuperación de contraseña para usuario ${user.id}: ${codigo}`)

    res.status(201).json({ userId: user.id })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})

// POST /api/auth/reset-password
authRouter.post("/reset-password", async (req, res) => {
  try {
    const { userId, codigo, password } = req.body

    if (!userId || !codigo || !password) {
      res.status(400).json({ error: { code: "invalid_body", message: "Faltan datos" } })
      return
    }

    const result = await db.query(
      `SELECT id, codigo_hash, intentos, max_intentos
       FROM password_reset_tokens
       WHERE usuario_id = $1 AND usado = false AND expira_en > NOW()
       ORDER BY creado_en DESC LIMIT 1`,
      [userId]
    )
    const tokenRow = result.rows[0]

    if (!tokenRow) {
      res.status(401).json({
        error: { code: "expired", message: "Código expirado o ya usado. Solicita uno nuevo." }
      })
      return
    }

    if (tokenRow.intentos >= tokenRow.max_intentos) {
      res.status(429).json({ error: { code: "too_many_attempts", message: "Demasiados intentos" } })
      return
    }

    const valid = await bcrypt.compare(codigo, tokenRow.codigo_hash)
    if (!valid) {
      await db.query(`UPDATE password_reset_tokens SET intentos = intentos + 1 WHERE id = $1`, [tokenRow.id])
      res.status(401).json({ error: { code: "invalid_code", message: "Código inválido" } })
      return
    }

    const nuevoHash = await bcrypt.hash(password, 10)
    await db.query(`UPDATE usuarios SET contrasena_hash = $1 WHERE id = $2`, [nuevoHash, userId])
    await db.query(`UPDATE password_reset_tokens SET usado = true WHERE id = $1`, [tokenRow.id])

    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: { code: "server_error", message: "Error interno" } })
  }
})
