import { z } from "zod";

export const crearDelegacionSchema = z.object({
  infanteId: z.string().uuid("ID de infante inválido"),
  motivo: z.string().max(255).optional(),
});

export type CrearDelegacionInput = z.infer<typeof crearDelegacionSchema>;