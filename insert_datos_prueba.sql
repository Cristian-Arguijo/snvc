-- =====================================================================
-- Datos de prueba para bdIngSoft (Sistema de Vacunación)
-- Actualizado para reflejar el esquema vigente (dump 2026-07-10):
--   - Nueva tabla centros_salud
--   - Nueva tabla infantes_centros (vinculación infante <-> centro)
--   - Nueva tabla usuarios_centros (vinculación personal <-> centro)
--   - personal_salud.centro_salud (texto) reemplazada por centro_salud_id (FK)
--   - carnet_vacunacion agrega centro_aplicacion_id
--   - notificaciones agrega tipo e infante_centro_id
-- Cada tabla incluye un mínimo de 10 registros de ejemplo
-- Generado para pruebas de desarrollo, no usar en producción
-- =====================================================================

-- 1) departamentos
INSERT INTO public.departamentos (id, nombre) VALUES
(1, 'Francisco Morazán'), (2, 'Cortés'), (3, 'Atlántida'), (4, 'Choluteca'), (5, 'Comayagua'), (6, 'Copán'), (7, 'El Paraíso'), (8, 'Olancho'), (9, 'Santa Bárbara'), (10, 'Yoro');

-- 2) municipios
INSERT INTO public.municipios (id, nombre, departamento_id) VALUES
(1, 'Tegucigalpa', 1), (2, 'San Pedro Sula', 2), (3, 'La Ceiba', 3), (4, 'Choluteca', 4), (5, 'Comayagua', 5), (6, 'Santa Rosa de Copán', 6), (7, 'Danlí', 7), (8, 'Juticalpa', 8), (9, 'Santa Bárbara', 9), (10, 'Yoro', 10);

-- 3) idiomas (se agregan 7 para completar 10 junto con los 3 ya existentes: es, miq, cab)
INSERT INTO public.idiomas (id, codigo, nombre) VALUES
(4, 'tol', 'Tolupán'), (5, 'pech', 'Pech'), (6, 'cho', 'Chortí'), (7, 'len', 'Lenca'), (8, 'tah', 'Tawahka'), (9, 'nah', 'Náhuatl'), (10, 'eng', 'Inglés');

-- 4) centros_salud (tabla nueva en el esquema actualizado)
INSERT INTO public.centros_salud (id, nombre, codigo, tipo, direccion, telefono, municipio_id, activo) VALUES
(1, 'Centro de Salud Comayagüela', 'CS-001', 'CESAMO', 'Barrio Belén, Comayagüela', '22201001', 1, true),
(2, 'Hospital Escuela', 'CS-002', 'Hospital', 'Bulevar Suyapa', '22201002', 2, true),
(3, 'Clínica Materno Infantil', 'CS-003', 'Clínica', 'Barrio El Iman, La Ceiba', '22201003', 3, true),
(4, 'Centro de Salud San Pedro Sula Sur', 'CS-004', 'CESAMO', 'Col. Rivera Hernández', '22201004', 4, true),
(5, 'Hospital Regional Atlántida', 'CS-005', 'Hospital', 'Barrio Los Andes, Comayagua', '22201005', 5, true),
(6, 'Centro de Salud Choluteca Centro', 'CS-006', 'CESAMO', 'Barrio Casería, Choluteca', '22201006', 6, true),
(7, 'Hospital Santa Teresita', 'CS-007', 'Hospital', 'Barrio El Centro, Danlí', '22201007', 7, true),
(8, 'Centro de Salud Danlí', 'CS-008', 'CESAMO', 'Col. Las Colinas, Danlí', '22201008', 8, true),
(9, 'Hospital San Marcos de Ocotepeque', 'CS-009', 'Hospital', 'Barrio Centro, Santa Bárbara', '22201009', 9, true),
(10, 'Centro de Salud Yoro', 'CS-010', 'CESAMO', 'Barrio El Progreso, Yoro', '22201010', 10, true);

-- 5) usuarios (30 registros: 10 padres/encargados, 10 personal de salud, 5 personal de validación, 5 administradores)
INSERT INTO public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo) VALUES
('10000000-0000-0000-0000-000000000001', '0801-1981-00001', 'Pedro', 'Martinez', 'M', '1985-02-11', '90012993', 'Barrio El Centro, Col. Las Flores', 2, 'padre_encargado', 2, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000002', '0801-1982-00001', 'Laura', 'Rodriguez', 'F', '1986-03-12', '90028024', 'Barrio El Centro, Col. Las Flores', 3, 'padre_encargado', 3, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000003', '0801-1983-00001', 'Ricardo', 'Hernandez', 'M', '1987-04-13', '90032570', 'Barrio El Centro, Col. Las Flores', 4, 'padre_encargado', 4, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000004', '0801-1984-00001', 'Rosa', 'Lopez', 'F', '1988-05-14', '90043609', 'Barrio El Centro, Col. Las Flores', 5, 'padre_encargado', 5, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000005', '0801-1985-00001', 'Pedro', 'Garcia', 'M', '1989-06-15', '90053988', 'Barrio El Centro, Col. Las Flores', 6, 'padre_encargado', 6, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000006', '0801-1986-00001', 'Carmen', 'Perez', 'F', '1990-07-16', '90062842', 'Barrio El Centro, Col. Las Flores', 7, 'padre_encargado', 7, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000007', '0801-1987-00001', 'Manuel', 'Sanchez', 'M', '1991-08-17', '90077375', 'Barrio El Centro, Col. Las Flores', 8, 'padre_encargado', 8, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000008', '0801-1988-00001', 'Elena', 'Ramirez', 'F', '1992-09-18', '90085869', 'Barrio El Centro, Col. Las Flores', 9, 'padre_encargado', 9, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000009', '0801-1989-00001', 'Diego', 'Torres', 'M', '1993-01-10', '90097828', 'Barrio El Centro, Col. Las Flores', 10, 'padre_encargado', 10, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000010', '0801-1990-00001', 'Andrea', 'Flores', 'F', '1994-02-11', '90105770', 'Barrio El Centro, Col. Las Flores', 1, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000001', '0801-1991-00002', 'Jose', 'Martinez', 'M', '1980-03-12', '90111128', 'Barrio El Centro, Col. Las Flores', 2, 'personal_salud', 2, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000002', '0801-1992-00002', 'Carmen', 'Rodriguez', 'F', '1981-04-13', '90123554', 'Barrio El Centro, Col. Las Flores', 3, 'personal_salud', 3, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000003', '0801-1993-00002', 'Luis', 'Hernandez', 'M', '1982-05-14', '90137776', 'Barrio El Centro, Col. Las Flores', 4, 'personal_salud', 4, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000004', '0801-1994-00002', 'Laura', 'Lopez', 'F', '1983-06-15', '90146225', 'Barrio El Centro, Col. Las Flores', 5, 'personal_salud', 5, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000005', '0801-1995-00002', 'Pedro', 'Garcia', 'M', '1984-07-16', '90157908', 'Barrio El Centro, Col. Las Flores', 6, 'personal_salud', 6, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000006', '0801-1996-00002', 'Patricia', 'Perez', 'F', '1985-08-17', '90169968', 'Barrio El Centro, Col. Las Flores', 7, 'personal_salud', 7, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000007', '0801-1997-00002', 'Juan', 'Sanchez', 'M', '1986-09-18', '90173021', 'Barrio El Centro, Col. Las Flores', 8, 'personal_salud', 8, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000008', '0801-1998-00002', 'Elena', 'Ramirez', 'F', '1987-01-10', '90181934', 'Barrio El Centro, Col. Las Flores', 9, 'personal_salud', 9, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000009', '0801-1999-00002', 'Ricardo', 'Torres', 'M', '1988-02-11', '90198839', 'Barrio El Centro, Col. Las Flores', 10, 'personal_salud', 10, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000010', '0801-1980-00002', 'Maria', 'Flores', 'F', '1989-03-12', '90207184', 'Barrio El Centro, Col. Las Flores', 1, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000001', '0801-1981-00003', 'Diego', 'Martinez', 'M', '1978-04-13', '90218761', 'Barrio El Centro, Col. Las Flores', 2, 'personal_validacion', 2, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000002', '0801-1982-00003', 'Maria', 'Rodriguez', 'F', '1979-05-14', '90225081', 'Barrio El Centro, Col. Las Flores', 3, 'personal_validacion', 3, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000003', '0801-1983-00003', 'Francisco', 'Hernandez', 'M', '1980-06-15', '90234871', 'Barrio El Centro, Col. Las Flores', 4, 'personal_validacion', 4, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000004', '0801-1984-00003', 'Gabriela', 'Lopez', 'F', '1981-07-16', '90246999', 'Barrio El Centro, Col. Las Flores', 5, 'personal_validacion', 5, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000005', '0801-1985-00003', 'Juan', 'Garcia', 'M', '1982-08-17', '90255856', 'Barrio El Centro, Col. Las Flores', 6, 'personal_validacion', 6, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000001', '0801-1986-00004', 'Manuel', 'Martinez', 'M', '1975-09-18', '90267471', 'Barrio El Centro, Col. Las Flores', 7, 'administrador', 7, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000002', '0801-1987-00004', 'Rosa', 'Rodriguez', 'F', '1976-01-10', '90277945', 'Barrio El Centro, Col. Las Flores', 8, 'administrador', 8, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000003', '0801-1988-00004', 'Diego', 'Hernandez', 'M', '1977-02-11', '90287115', 'Barrio El Centro, Col. Las Flores', 9, 'administrador', 9, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000004', '0801-1989-00004', 'Ana', 'Lopez', 'F', '1978-03-12', '90297344', 'Barrio El Centro, Col. Las Flores', 10, 'administrador', 10, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000005', '0801-1990-00004', 'Miguel', 'Garcia', 'M', '1979-04-13', '90308670', 'Barrio El Centro, Col. Las Flores', 1, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true);

-- 6) infantes
INSERT INTO public.infantes (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, municipio_id, activo) VALUES
('50000000-0000-0000-0000-000000000001', '0801-1981-00009', 'Miguel', 'Martinez', 'M', '2020-01-10', 1, true),
('50000000-0000-0000-0000-000000000002', '0801-1982-00009', 'Patricia', 'Rodriguez', 'F', '2021-02-11', 2, true),
('50000000-0000-0000-0000-000000000003', '0801-1983-00009', 'Miguel', 'Hernandez', 'M', '2022-03-12', 3, true),
('50000000-0000-0000-0000-000000000004', '0801-1984-00009', 'Rosa', 'Lopez', 'F', '2023-04-13', 4, true),
('50000000-0000-0000-0000-000000000005', '0801-1985-00009', 'Pedro', 'Garcia', 'M', '2020-05-14', 5, true),
('50000000-0000-0000-0000-000000000006', '0801-1986-00009', 'Rosa', 'Perez', 'F', '2021-06-15', 6, true),
('50000000-0000-0000-0000-000000000007', '0801-1987-00009', 'Jose', 'Sanchez', 'M', '2022-07-16', 7, true),
('50000000-0000-0000-0000-000000000008', '0801-1988-00009', 'Rosa', 'Ramirez', 'F', '2023-08-17', 8, true),
('50000000-0000-0000-0000-000000000009', '0801-1989-00009', 'Francisco', 'Torres', 'M', '2020-09-18', 9, true),
('50000000-0000-0000-0000-000000000010', '0801-1990-00009', 'Elena', 'Flores', 'F', '2021-01-10', 10, true);

-- 7) personal_salud (ACTUALIZADO: la columna centro_salud (texto) fue reemplazada por centro_salud_id, FK a centros_salud)
INSERT INTO public.personal_salud (usuario_id, codigo_empleado, municipio_id, activo, centro_salud_id) VALUES
('20000000-0000-0000-0000-000000000001', 'EMP-1000', 1, true, 1),
('20000000-0000-0000-0000-000000000002', 'EMP-1001', 2, true, 2),
('20000000-0000-0000-0000-000000000003', 'EMP-1002', 3, true, 3),
('20000000-0000-0000-0000-000000000004', 'EMP-1003', 4, true, 4),
('20000000-0000-0000-0000-000000000005', 'EMP-1004', 5, true, 5),
('20000000-0000-0000-0000-000000000006', 'EMP-1005', 6, true, 6),
('20000000-0000-0000-0000-000000000007', 'EMP-1006', 7, true, 7),
('20000000-0000-0000-0000-000000000008', 'EMP-1007', 8, true, 8),
('20000000-0000-0000-0000-000000000009', 'EMP-1008', 9, true, 9),
('20000000-0000-0000-0000-000000000010', 'EMP-1009', 10, true, 10);

INSERT INTO public.personal_salud (usuario_id, codigo_empleado, municipio_id, activo, centro_salud_id) VALUES
('30000000-0000-0000-0000-000000000001', 'VAL-2000', 2, true, 2),
('30000000-0000-0000-0000-000000000002', 'VAL-2001', 3, true, 3),
('30000000-0000-0000-0000-000000000003', 'VAL-2002', 4, true, 4),
('30000000-0000-0000-0000-000000000004', 'VAL-2003', 5, true, 5),
('30000000-0000-0000-0000-000000000005', 'VAL-2004', 6, true, 6);

-- 8) tutores_infante
INSERT INTO public.tutores_infante (id, usuario_id, infante_id) VALUES
(1, '10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001'),
(2, '10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002'),
(3, '10000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003'),
(4, '10000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004'),
(5, '10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005'),
(6, '10000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000006'),
(7, '10000000-0000-0000-0000-000000000007', '50000000-0000-0000-0000-000000000007'),
(8, '10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008'),
(9, '10000000-0000-0000-0000-000000000009', '50000000-0000-0000-0000-000000000009'),
(10, '10000000-0000-0000-0000-000000000010', '50000000-0000-0000-0000-000000000010');

-- 9) vacunas_catalogo (el dump YA incluye 12 filas via COPY; se omite duplicar aquí para evitar choque de llave primaria)

-- 10) carnet_vacunacion (ACTUALIZADO: se agrega centro_aplicacion_id, FK a centros_salud)
INSERT INTO public.carnet_vacunacion (id, infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, motivo_rechazo, municipio_aplicacion_id, observaciones, centro_aplicacion_id) VALUES
(DEFAULT, '50000000-0000-0000-0000-000000000001', 1, 1, 'aplicada', '2026-01-10', '2026-01-12', NULL, '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-01-13 10:00:00-06', NULL, 1, 'Registro de prueba', 1),
(DEFAULT, '50000000-0000-0000-0000-000000000002', 2, 1, 'aplicada', '2026-02-10', '2026-02-12', NULL, '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '2026-02-13 10:00:00-06', NULL, 2, 'Registro de prueba', 2),
(DEFAULT, '50000000-0000-0000-0000-000000000003', 3, 1, 'proxima', '2026-03-10', NULL, NULL, '20000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', NULL, NULL, 3, 'Registro de prueba', 3),
(DEFAULT, '50000000-0000-0000-0000-000000000004', 4, 1, 'pendiente_verificacion', '2026-04-10', NULL, NULL, '20000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', NULL, NULL, 4, 'Registro de prueba', 4),
(DEFAULT, '50000000-0000-0000-0000-000000000005', 5, 1, 'aplicada', '2026-05-10', '2026-05-12', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2026-05-13 10:00:00-06', NULL, 5, 'Registro de prueba', 5),
(DEFAULT, '50000000-0000-0000-0000-000000000006', 6, 1, 'no_aplicada', '2026-06-10', NULL, NULL, '20000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000001', NULL, NULL, 6, 'Registro de prueba', 6),
(DEFAULT, '50000000-0000-0000-0000-000000000007', 7, 1, 'aplicada', '2026-07-10', '2026-07-12', NULL, '20000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000002', '2026-07-13 10:00:00-06', NULL, 7, 'Registro de prueba', 7),
(DEFAULT, '50000000-0000-0000-0000-000000000008', 8, 1, 'rechazada', '2026-08-10', NULL, NULL, '20000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000003', NULL, 'No cumple edad mínima', 8, 'Registro de prueba', 8),
(DEFAULT, '50000000-0000-0000-0000-000000000009', 9, 1, 'aplicada', '2026-09-10', '2026-09-12', NULL, '20000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000004', '2026-09-13 10:00:00-06', NULL, 9, 'Registro de prueba', 9),
(DEFAULT, '50000000-0000-0000-0000-000000000010', 10, 1, 'proxima', '2026-01-10', NULL, NULL, '20000000-0000-0000-0000-000000000010', '30000000-0000-0000-0000-000000000005', NULL, NULL, 10, 'Registro de prueba', 10);

INSERT INTO public.carnet_vacunacion
  (infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada,
   registrado_por, municipio_aplicacion_id, observaciones, centro_aplicacion_id) VALUES
('50000000-0000-0000-0000-000000000002', 3, 1, 'pendiente_verificacion', '2026-07-01', '2026-07-01',
 '20000000-0000-0000-0000-000000000002', 3, 'Pendiente de validación', 2),
('50000000-0000-0000-0000-000000000003', 2, 1, 'pendiente_verificacion', '2026-07-02', '2026-07-02',
 '20000000-0000-0000-0000-000000000003', 4, 'Pendiente de validación', 3),
('50000000-0000-0000-0000-000000000005', 6, 1, 'pendiente_verificacion', '2026-07-03', '2026-07-03',
 '20000000-0000-0000-0000-000000000005', 6, 'Pendiente de validación', 5),
('50000000-0000-0000-0000-000000000006', 7, 1, 'pendiente_verificacion', '2026-07-04', '2026-07-04',
 '20000000-0000-0000-0000-000000000006', 7, 'Pendiente de validación', 6);

-- 11) delegaciones_qr
INSERT INTO public.delegaciones_qr (id, tutor_id, infante_id, qr_token_hash, expira_en, usado) VALUES
(DEFAULT, '10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'qrhash_1000abcdef', '2026-08-10 12:00:00-06', true),
(DEFAULT, '10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 'qrhash_1001abcdef', '2026-08-11 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', 'qrhash_1002abcdef', '2026-08-12 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004', 'qrhash_1003abcdef', '2026-08-13 12:00:00-06', true),
(DEFAULT, '10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005', 'qrhash_1004abcdef', '2026-08-14 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000006', 'qrhash_1005abcdef', '2026-08-15 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000007', '50000000-0000-0000-0000-000000000007', 'qrhash_1006abcdef', '2026-08-16 12:00:00-06', true),
(DEFAULT, '10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008', 'qrhash_1007abcdef', '2026-08-17 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000009', '50000000-0000-0000-0000-000000000009', 'qrhash_1008abcdef', '2026-08-18 12:00:00-06', false),
(DEFAULT, '10000000-0000-0000-0000-000000000010', '50000000-0000-0000-0000-000000000010', 'qrhash_1009abcdef', '2026-08-19 12:00:00-06', true);

-- 12) infantes_centros (tabla nueva: solicitudes de vinculación infante <-> centro de salud)
INSERT INTO public.infantes_centros (id, infante_id, centro_salud_id, estado, solicitado_por, solicitado_en, respondido_por, respondido_en, nota_respuesta) VALUES
(DEFAULT, '50000000-0000-0000-0000-000000000001', 1, 'aceptada', '10000000-0000-0000-0000-000000000001', '2026-06-01 09:00:00-06', '20000000-0000-0000-0000-000000000001', '2026-06-01 15:00:00-06', 'Vinculación aprobada'),
(DEFAULT, '50000000-0000-0000-0000-000000000002', 2, 'pendiente', '10000000-0000-0000-0000-000000000002', '2026-06-02 09:00:00-06', NULL, NULL, NULL),
(DEFAULT, '50000000-0000-0000-0000-000000000003', 3, 'aceptada', '10000000-0000-0000-0000-000000000003', '2026-06-03 09:00:00-06', '20000000-0000-0000-0000-000000000003', '2026-06-03 15:00:00-06', 'Vinculación aprobada'),
(DEFAULT, '50000000-0000-0000-0000-000000000004', 4, 'rechazada', '10000000-0000-0000-0000-000000000004', '2026-06-04 09:00:00-06', '20000000-0000-0000-0000-000000000004', '2026-06-04 15:00:00-06', 'No corresponde al centro'),
(DEFAULT, '50000000-0000-0000-0000-000000000005', 5, 'aceptada', '10000000-0000-0000-0000-000000000005', '2026-06-05 09:00:00-06', '20000000-0000-0000-0000-000000000005', '2026-06-05 15:00:00-06', 'Vinculación aprobada'),
(DEFAULT, '50000000-0000-0000-0000-000000000006', 6, 'pendiente', '10000000-0000-0000-0000-000000000006', '2026-06-06 09:00:00-06', NULL, NULL, NULL),
(DEFAULT, '50000000-0000-0000-0000-000000000007', 7, 'aceptada', '10000000-0000-0000-0000-000000000007', '2026-06-07 09:00:00-06', '20000000-0000-0000-0000-000000000007', '2026-06-07 15:00:00-06', 'Vinculación aprobada'),
(DEFAULT, '50000000-0000-0000-0000-000000000008', 8, 'revocada', '10000000-0000-0000-0000-000000000008', '2026-06-08 09:00:00-06', '20000000-0000-0000-0000-000000000008', '2026-06-09 10:00:00-06', 'Revocada por el tutor'),
(DEFAULT, '50000000-0000-0000-0000-000000000009', 9, 'aceptada', '10000000-0000-0000-0000-000000000009', '2026-06-09 09:00:00-06', '20000000-0000-0000-0000-000000000009', '2026-06-09 15:00:00-06', 'Vinculación aprobada'),
(DEFAULT, '50000000-0000-0000-0000-000000000010', 10, 'pendiente', '10000000-0000-0000-0000-000000000010', '2026-06-10 09:00:00-06', NULL, NULL, NULL);

-- 13) usuarios_centros (tabla nueva: vinculación de personal a centros de salud)
INSERT INTO public.usuarios_centros (id, usuario_id, centro_salud_id, activo, vinculado_en) VALUES
(DEFAULT, '20000000-0000-0000-0000-000000000001', 1, true, '2026-01-01 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000002', 2, true, '2026-01-02 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000003', 3, true, '2026-01-03 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000004', 4, true, '2026-01-04 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000005', 5, true, '2026-01-05 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000006', 6, true, '2026-01-06 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000007', 7, true, '2026-01-07 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000008', 8, true, '2026-01-08 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000009', 9, true, '2026-01-09 08:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000010', 10, true, '2026-01-10 08:00:00-06');

INSERT INTO public.usuarios_centros (usuario_id, centro_salud_id, activo) VALUES
('30000000-0000-0000-0000-000000000001', 2, true),
('30000000-0000-0000-0000-000000000002', 3, true),
('30000000-0000-0000-0000-000000000003', 4, true),
('30000000-0000-0000-0000-000000000004', 5, true),
('30000000-0000-0000-0000-000000000005', 6, true);

-- 14) intentos_login
INSERT INTO public.intentos_login (id, numero_identidad, ip_address, exitoso) VALUES
(DEFAULT, '080119801000', '190.10.0.100', false),
(DEFAULT, '080119811001', '190.10.1.101', true),
(DEFAULT, '080119821002', '190.10.2.102', true),
(DEFAULT, '080119831003', '190.10.3.103', true),
(DEFAULT, '080119841004', '190.10.4.104', false),
(DEFAULT, '080119851005', '190.10.5.105', true),
(DEFAULT, '080119861006', '190.10.6.106', true),
(DEFAULT, '080119871007', '190.10.7.107', true),
(DEFAULT, '080119881008', '190.10.8.108', false),
(DEFAULT, '080119891009', '190.10.9.109', true);

-- 15) notificaciones (ACTUALIZADO: se agregan tipo e infante_centro_id)
INSERT INTO public.notificaciones (id, usuario_id, infante_id, vacuna_id, canal, mensaje, estado, programada_para, enviada_en, tipo, infante_centro_id) VALUES
(DEFAULT, '10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 1, 'push', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-01 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 2, 'sms', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-02 08:00:00-06', '2026-07-02 09:00:00-06', 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', 3, 'push', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-03 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004', 4, 'sms', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-04 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005', 5, 'push', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-05 08:00:00-06', '2026-07-05 09:00:00-06', 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000006', 6, 'sms', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-06 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000007', '50000000-0000-0000-0000-000000000007', 7, 'push', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-07 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008', 8, 'sms', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-08 08:00:00-06', '2026-07-08 09:00:00-06', 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000009', '50000000-0000-0000-0000-000000000009', 9, 'push', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-09 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000010', '50000000-0000-0000-0000-000000000010', 10, 'sms', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-10 08:00:00-06', NULL, 'vacuna_proxima', NULL),
(DEFAULT, '10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', NULL, 'push', 'Su solicitud de vinculación está pendiente de respuesta', 'enviada', '2026-06-02 09:05:00-06', '2026-06-02 09:05:00-06', 'solicitud_vinculacion', 2),
(DEFAULT, '10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008', NULL, 'push', 'Su vinculación con el centro de salud fue revocada', 'enviada', '2026-06-09 10:05:00-06', '2026-06-09 10:05:00-06', 'vinculacion_rechazada', 8);

-- 16) otp_sms
INSERT INTO public.otp_sms (id, usuario_id, codigo_hash, expira_en, usado, intentos, max_intentos) VALUES
(DEFAULT, '10000000-0000-0000-0000-000000000001', 'otp_hash_2000', '2026-07-01 10:30:00-06', true, 0, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000002', 'otp_hash_2001', '2026-07-02 10:30:00-06', false, 1, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000003', 'otp_hash_2002', '2026-07-03 10:30:00-06', true, 2, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000004', 'otp_hash_2003', '2026-07-04 10:30:00-06', false, 3, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000005', 'otp_hash_2004', '2026-07-05 10:30:00-06', true, 4, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000006', 'otp_hash_2005', '2026-07-06 10:30:00-06', false, 0, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000007', 'otp_hash_2006', '2026-07-07 10:30:00-06', true, 1, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000008', 'otp_hash_2007', '2026-07-08 10:30:00-06', false, 2, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000009', 'otp_hash_2008', '2026-07-09 10:30:00-06', true, 3, 5),
(DEFAULT, '10000000-0000-0000-0000-000000000010', 'otp_hash_2009', '2026-07-10 10:30:00-06', false, 4, 5);

-- 17) registros_offline
INSERT INTO public.registros_offline (id, personal_salud_id, payload, estado_sync, intentos_sync, error_detalle, sincronizado_en) VALUES
(DEFAULT, '20000000-0000-0000-0000-000000000001', '{"infante_id":"50000000-0000-0000-0000-000000000001","vacuna_id":1,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000002', '{"infante_id":"50000000-0000-0000-0000-000000000002","vacuna_id":2,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-02 11:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000003', '{"infante_id":"50000000-0000-0000-0000-000000000003","vacuna_id":3,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000004', '{"infante_id":"50000000-0000-0000-0000-000000000004","vacuna_id":4,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000005', '{"infante_id":"50000000-0000-0000-0000-000000000005","vacuna_id":5,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-05 11:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000006', '{"infante_id":"50000000-0000-0000-0000-000000000006","vacuna_id":6,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000007', '{"infante_id":"50000000-0000-0000-0000-000000000007","vacuna_id":7,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000008', '{"infante_id":"50000000-0000-0000-0000-000000000008","vacuna_id":8,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-08 11:00:00-06'),
(DEFAULT, '20000000-0000-0000-0000-000000000009', '{"infante_id":"50000000-0000-0000-0000-000000000009","vacuna_id":9,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
(DEFAULT, '20000000-0000-0000-0000-000000000010', '{"infante_id":"50000000-0000-0000-0000-000000000010","vacuna_id":10,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL);

-- 18) sesiones
INSERT INTO public.sesiones (id, usuario_id, token_hash, ip_address, user_agent, expira_en) VALUES
(DEFAULT, '10000000-0000-0000-0000-000000000001', 'token_hash_3000', '190.10.0.50', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-01 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000002', 'token_hash_3001', '190.10.1.51', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-02 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000003', 'token_hash_3002', '190.10.2.52', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-03 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000004', 'token_hash_3003', '190.10.3.53', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-04 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000005', 'token_hash_3004', '190.10.4.54', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-05 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000006', 'token_hash_3005', '190.10.5.55', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-06 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000007', 'token_hash_3006', '190.10.6.56', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-07 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000008', 'token_hash_3007', '190.10.7.57', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-08 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000009', 'token_hash_3008', '190.10.8.58', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-09 23:59:00-06'),
(DEFAULT, '10000000-0000-0000-0000-000000000010', 'token_hash_3009', '190.10.9.59', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-10 23:59:00-06');

-- Actualizar las secuencias para que los próximos INSERT automáticos no choquen con estos IDs
SELECT setval('public.departamentos_id_seq', 10, true);
SELECT setval('public.municipios_id_seq', 10, true);
SELECT setval('public.idiomas_id_seq', 10, true);
SELECT setval('public.centros_salud_id_seq', 10, true);
SELECT setval('public.tutores_infante_id_seq', 10, true);
SELECT setval('public.carnet_vacunacion_id_seq', 10, true);
SELECT setval('public.infantes_centros_id_seq', 10, true);
SELECT setval('public.usuarios_centros_id_seq', 10, true);
SELECT setval('public.intentos_login_id_seq', 10, true);
SELECT setval('public.notificaciones_id_seq', 12, true);
SELECT setval('public.otp_sms_id_seq', 10, true);