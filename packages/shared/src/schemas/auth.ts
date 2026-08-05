import { z } from "zod";
import { ROLES } from "../constants/roles";

// ───── Web (DNI + password) ─────
export const loginSchema = z.object({
  numeroIdentidad: z.string().min(1, "El número de identidad es obligatorio"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
})

export type LoginInput = z.infer<typeof loginSchema>

// ───── Mobile: 3 métodos ─────

/** Padre login: QR (string del QR como payload) */
export const loginQrSchema = z.object({
  method: z.literal("qr"),
  qrPayload: z.string().min(8, "QR inválido"),
});

export type LoginQrInput = z.infer<typeof loginQrSchema>;

/** Personal login: código de empleado + contraseña */
export const loginEmployeeSchema = z.object({
  method: z.literal("employee_code"),
  codigo: z.string().min(3, "Código de empleado requerido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export type LoginEmployeeInput = z.infer<typeof loginEmployeeSchema>;

/** Unión discriminada para login mobile */
export const loginMobileSchema = z.discriminatedUnion("method", [
  loginQrSchema,
  loginEmployeeSchema,
]);

export type LoginMobileInput = z.infer<typeof loginMobileSchema>;

/** Web register: con DNI */
export const registerStep1Schema = z.object({
  numeroIdentidad: z
    .string()
    .regex(/^\d{4}-\d{4}-\d{5}$/, "Formato: 0801-1990-12345")
    .refine(
      (identidad) => Number(identidad.slice(5, 9)) <= new Date().getFullYear(),
      "El año de la identidad no puede ser mayor al año actual"
    ),
  nombres: z.string().min(2, "Mínimo 2 caracteres"),
  apellidos: z.string().min(2, "Mínimo 2 caracteres"),
  codigoArea: z.enum(["+504", "+502", "+503", "+505", "+52", "+1"], {
    required_error: "Selecciona el código de área",
  }),
  telefono: z.string().regex(
    /^(?:\d{4}-\d{4}|\d{3}-\d{4}|\(\d{3}\) \d{3}-\d{4}|\d{3} \d{3} \d{4})$/,
    "Ingresa un número telefónico válido"
  ),
  sexo: z.enum(["M", "F", "O"], { required_error: "Selecciona el sexo" }),
  fechaNacimiento: z
    .string()
    .min(1, "Fecha de nacimiento obligatoria")
    .refine(
      (d) => {
        const [year, month, day] = d.split("-").map(Number)
        const date = new Date(year, month - 1, day)
        const hoy = new Date()
        const hace12Anios = new Date(hoy.getFullYear() - 12, hoy.getMonth(), hoy.getDate())
        return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
          && date < hace12Anios
      },
      { message: "Debes tener más de 12 años" }
    ),
}).superRefine(({ codigoArea, telefono }, ctx) => {
  const formatosPorCodigo: Record<string, RegExp> = {
    "+504": /^\d{4}-\d{4}$/,
    "+502": /^\d{4}-\d{4}$/,
    "+503": /^\d{4}-\d{4}$/,
    "+505": /^\d{4}-\d{4}$/,
    "+52": /^\d{3} \d{3} \d{4}$/,
    "+1": /^\(\d{3}\) \d{3}-\d{4}$/,
  }

  if (!formatosPorCodigo[codigoArea].test(telefono)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["telefono"],
      message: "El número no coincide con el formato del código de área seleccionado",
    })
  }
})
export type RegisterStep1Input = z.infer<typeof registerStep1Schema>

export const registerStep2Schema = z
  .object({
    password: z.string().min(8, "Mínimo 8 caracteres"),
    confirmPassword: z.string().min(8, "Mínimo 8 caracteres"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type RegisterStep2Input = z.infer<typeof registerStep2Schema>;

export const registerStep3Schema = z.object({
  rol: z.literal(ROLES.PADRE_ENCARGADO),
  centroId: z.string().min(1, "Selecciona un centro"),
})

export type RegisterStep3Input = z.infer<typeof registerStep3Schema>;

// ───── OTP ─────
export const otpSchema = z.object({
  userId: z.string().min(1, "ID de usuario requerido"),
  code: z
    .string()
    .length(6, "El código tiene 6 dígitos")
    .regex(/^\d{6}$/, "Solo dígitos"),
});

export type OtpInput = z.infer<typeof otpSchema>;

// ───── Personal: registro de vacuna (online u offline) ─────
export const registrarVacunaSchema = z.object({
  tipoVacuna: z.string().min(1, "Tipo de vacuna obligatorio"),
  lote: z.string().min(1, "Lote obligatorio"),
  fechaAplicacion: z.string().min(1, "Fecha de aplicación obligatoria"),
  observaciones: z.string().max(500, "Máximo 500 caracteres").optional(),
});

export type RegistrarVacunaInput = z.infer<typeof registrarVacunaSchema>;

/** Login por número de identidad (padre) */
export const loginIdentidadSchema = z.object({
  numeroIdentidad: z.string().regex(/^\d{4}-\d{4}-\d{5}$/, "Formato: 0801-1990-12345"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export type LoginIdentidadInput = z.infer<typeof loginIdentidadSchema>;

/** Login por código de empleado (personal/admin) */
export const loginEmpleadoSchema = z.object({
  codigoEmpleado: z
    .string()
    .regex(/^[A-Z]{3}-\d{3}$/, "Formato: XXX-NNN (ej. ENF-001)"),
  centroSaludId: z.string().min(1, "Selecciona un centro de salud"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
});

export type LoginEmpleadoInput = z.infer<typeof loginEmpleadoSchema>;

// ───── Recuperar contraseña (código de 6 dígitos, sin correo real) ─────

/** Paso 1: solicitar el código de recuperación */
export const forgotPasswordSchema = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("identidad"),
    numeroIdentidad: z.string().regex(/^\d{4}-\d{4}-\d{5}$/, "Formato: 0801-1990-12345"),
  }),
  z.object({
    tipo: z.literal("empleado"),
    codigoEmpleado: z.string().regex(/^[A-Z]{3}-\d{3}$/, "Formato: XXX-NNN (ej. ENF-001)"),
    centroSaludId: z.string().min(1, "Selecciona un centro de salud"),
  }),
]);

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

/** Paso 2: canjear el código por una contraseña nueva */
export const resetPasswordSchema = z
  .object({
    userId: z.string().min(1, "ID de usuario requerido"),
    codigo: z
      .string()
      .length(6, "El código tiene 6 dígitos")
      .regex(/^\d{6}$/, "Solo dígitos"),
    password: z.string().min(8, "Mínimo 8 caracteres"),
    confirmPassword: z.string().min(8, "Mínimo 8 caracteres"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
