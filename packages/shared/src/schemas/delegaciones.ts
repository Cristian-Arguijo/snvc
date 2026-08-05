import { z } from "zod";

export const crearDelegacionSchema = z.object({
  infanteId: z.string().uuid("ID de infante inválido"),
  motivo: z.string().max(255).optional(),
});

export type CrearDelegacionInput = z.infer<typeof crearDelegacionSchema>;

export const verificarDelegacionSchema = z.object({
  qrPayload: z
    .string()
    .regex(/^SNCV-DELEGACION:v1:[A-Za-z0-9_-]{40,}$/, "Código QR de delegación inválido"),
});

export type VerificarDelegacionInput = z.infer<typeof verificarDelegacionSchema>;
