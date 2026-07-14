import { z } from "zod";
import { ESTADOS_VACUNA } from "../constants/estados-vacuna";
import { TIPOS_VACUNA } from "../constants/tipos-vacuna";

export const vacunasFilterSchema = z.object({
  estado: z.enum([
    ESTADOS_VACUNA.PENDIENTE,
    ESTADOS_VACUNA.VERIFICADA,
    ESTADOS_VACUNA.RECHAZADA,
    ESTADOS_VACUNA.EXPIRADA,
  ]),
  vacunaNombre: z.enum(TIPOS_VACUNA).optional(),
  desde: z.string().optional(),
  hasta: z.string().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type VacunasFilter = z.infer<typeof vacunasFilterSchema>;

export const verificarVacunaSchema = z.object({
  nota: z.string().max(500, "Máximo 500 caracteres").optional(),
});

export type VerificarVacunaInput = z.infer<typeof verificarVacunaSchema>;

export const rechazarVacunaSchema = z.object({
  motivo: z
    .string()
    .min(10, "Mínimo 10 caracteres")
    .max(500, "Máximo 500 caracteres"),
});

export type RechazarVacunaInput = z.infer<typeof rechazarVacunaSchema>;

export const historialFilterSchema = z.object({
  desde: z.string().optional(),
  hasta: z.string().optional(),
  resultado: z.enum([
    ESTADOS_VACUNA.VERIFICADA,
    ESTADOS_VACUNA.RECHAZADA,
  ]),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type HistorialFilter = z.infer<typeof historialFilterSchema>;
