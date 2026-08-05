-- Cambios de base de datos que acompañan al módulo "Registrar vacuna".
-- Ejecutar UNA VEZ sobre cualquier base de datos que ya exista
-- (si alguien crea la BD desde cero con schema_snvc.sql, el paso 1 ya
-- viene incluido ahí y puede omitirse).

-- 1) Nueva columna para el número de lote de la vacuna aplicada.
ALTER TABLE public.carnet_vacunacion
  ADD COLUMN IF NOT EXISTS lote character varying(50);

-- 2) Bug preexistente: usuarios_centros solía quedar vacía tras el
--    seed, lo que impedía que el login devolviera centros y bloqueaba
--    TODO el panel de personal/admin (no solo este módulo). Se
--    completa a partir de personal_salud.centro_salud_id.
INSERT INTO public.usuarios_centros (usuario_id, centro_salud_id, activo)
SELECT ps.usuario_id, ps.centro_salud_id, true
FROM public.personal_salud ps
WHERE NOT EXISTS (
  SELECT 1 FROM public.usuarios_centros uc
  WHERE uc.usuario_id = ps.usuario_id AND uc.centro_salud_id = ps.centro_salud_id
);

-- 3) Nueva columna para saber cuando se creo cada cuenta. Antes no
--    existia, por eso la columna "Creado" en el panel de admin
--    siempre mostraba un guion. Las cuentas ya existentes quedan
--    con la fecha de hoy (no hay forma de saber la fecha real).
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS creado_en timestamp with time zone DEFAULT now() NOT NULL;
