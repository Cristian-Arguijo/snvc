-- =====================================================================
-- DATOS DE PRUEBA PARA SNCV - VERSIÓN CORREGIDA
-- =====================================================================

-- 1) departamentos
INSERT INTO public.departamentos (id, nombre) VALUES
(1, 'Francisco Morazán'), (2, 'Cortés'), (3, 'Atlántida'), (4, 'Choluteca'), 
(5, 'Comayagua'), (6, 'Copán'), (7, 'El Paraíso'), (8, 'Olancho'), 
(9, 'Santa Bárbara'), (10, 'Yoro');

-- 2) municipios
INSERT INTO public.municipios (id, nombre, departamento_id) VALUES
(1, 'Tegucigalpa', 1), (2, 'San Pedro Sula', 2), (3, 'La Ceiba', 3), 
(4, 'Choluteca', 4), (5, 'Comayagua', 5), (6, 'Santa Rosa de Copán', 6), 
(7, 'Danlí', 7), (8, 'Juticalpa', 8), (9, 'Santa Bárbara', 9), (10, 'Yoro', 10);

-- 3) idiomas
INSERT INTO public.idiomas (id, codigo, nombre) VALUES
(1, 'es', 'Español'), (2, 'eng', 'Inglés'), (3, 'tol', 'Tolupán'), 
(4, 'pech', 'Pech'), (5, 'cho', 'Chortí'), (6, 'len', 'Lenca'), 
(7, 'tah', 'Tawahka'), (8, 'nah', 'Náhuatl');

-- 4) centros_salud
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

-- 5) usuarios
INSERT INTO public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo) VALUES
('10000000-0000-0000-0000-000000000001', '0801-1981-00001', 'Pedro', 'Martinez', 'M', '1985-02-11', '90012993', 'Barrio El Centro', 1, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000002', '0801-1982-00002', 'Laura', 'Rodriguez', 'F', '1986-03-12', '90028024', 'Barrio El Centro', 2, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000003', '0801-1983-00003', 'Ricardo', 'Hernandez', 'M', '1987-04-13', '90032570', 'Barrio El Centro', 3, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000004', '0801-1984-00004', 'Rosa', 'Lopez', 'F', '1988-05-14', '90043609', 'Barrio El Centro', 4, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000005', '0801-1985-00005', 'Pedro', 'Garcia', 'M', '1989-06-15', '90053988', 'Barrio El Centro', 5, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000006', '0801-1986-00006', 'Carmen', 'Perez', 'F', '1990-07-16', '90062842', 'Barrio El Centro', 6, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000007', '0801-1987-00007', 'Manuel', 'Sanchez', 'M', '1991-08-17', '90077375', 'Barrio El Centro', 7, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000008', '0801-1988-00008', 'Elena', 'Ramirez', 'F', '1992-09-18', '90085869', 'Barrio El Centro', 8, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000009', '0801-1989-00009', 'Diego', 'Torres', 'M', '1993-01-10', '90097828', 'Barrio El Centro', 9, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('10000000-0000-0000-0000-000000000010', '0801-1990-00010', 'Andrea', 'Flores', 'F', '1994-02-11', '90105770', 'Barrio El Centro', 10, 'padre_encargado', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true);

-- Personal de Salud
INSERT INTO public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo) VALUES
('20000000-0000-0000-0000-000000000001', '0801-1991-00011', 'Jose', 'Martinez', 'M', '1980-03-12', '90111128', 'Barrio El Centro', 1, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000002', '0801-1992-00012', 'Carmen', 'Rodriguez', 'F', '1981-04-13', '90123554', 'Barrio El Centro', 2, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000003', '0801-1993-00013', 'Luis', 'Hernandez', 'M', '1982-05-14', '90137776', 'Barrio El Centro', 3, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000004', '0801-1994-00014', 'Laura', 'Lopez', 'F', '1983-06-15', '90146225', 'Barrio El Centro', 4, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000005', '0801-1995-00015', 'Pedro', 'Garcia', 'M', '1984-07-16', '90157908', 'Barrio El Centro', 5, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000006', '0801-1996-00016', 'Patricia', 'Perez', 'F', '1985-08-17', '90169968', 'Barrio El Centro', 6, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000007', '0801-1997-00017', 'Juan', 'Sanchez', 'M', '1986-09-18', '90173021', 'Barrio El Centro', 7, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000008', '0801-1998-00018', 'Elena', 'Ramirez', 'F', '1987-01-10', '90181934', 'Barrio El Centro', 8, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000009', '0801-1999-00019', 'Ricardo', 'Torres', 'M', '1988-02-11', '90198839', 'Barrio El Centro', 9, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('20000000-0000-0000-0000-000000000010', '0801-1980-00020', 'Maria', 'Flores', 'F', '1989-03-12', '90207184', 'Barrio El Centro', 10, 'personal_salud', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true);

-- Personal de Validación
INSERT INTO public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo) VALUES
('30000000-0000-0000-0000-000000000001', '0801-1981-00021', 'Diego', 'Martinez', 'M', '1978-04-13', '90218761', 'Barrio El Centro', 2, 'personal_validacion', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000002', '0801-1982-00022', 'Maria', 'Rodriguez', 'F', '1979-05-14', '90225081', 'Barrio El Centro', 3, 'personal_validacion', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000003', '0801-1983-00023', 'Francisco', 'Hernandez', 'M', '1980-06-15', '90234871', 'Barrio El Centro', 4, 'personal_validacion', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000004', '0801-1984-00024', 'Gabriela', 'Lopez', 'F', '1981-07-16', '90246999', 'Barrio El Centro', 5, 'personal_validacion', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('30000000-0000-0000-0000-000000000005', '0801-1985-00025', 'Juan', 'Garcia', 'M', '1982-08-17', '90255856', 'Barrio El Centro', 6, 'personal_validacion', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true);

-- Administradores
INSERT INTO public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo) VALUES
('40000000-0000-0000-0000-000000000001', '0801-1986-00026', 'Manuel', 'Martinez', 'M', '1975-09-18', '90267471', 'Barrio El Centro', 7, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000002', '0801-1987-00027', 'Rosa', 'Rodriguez', 'F', '1976-01-10', '90277945', 'Barrio El Centro', 8, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000003', '0801-1988-00028', 'Diego', 'Hernandez', 'M', '1977-02-11', '90287115', 'Barrio El Centro', 9, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000004', '0801-1989-00029', 'Ana', 'Lopez', 'F', '1978-03-12', '90297344', 'Barrio El Centro', 10, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true),
('40000000-0000-0000-0000-000000000005', '0801-1990-00030', 'Miguel', 'Garcia', 'M', '1979-04-13', '90308670', 'Barrio El Centro', 1, 'administrador', 1, '$2b$10$flg4Rbg75gHvNcgEVgoi8.OcfhYTB.AYOtfrisUCM1gNwz3ouPR8C', true);

-- 6) infantes
INSERT INTO public.infantes (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, municipio_id, activo) VALUES
('50000000-0000-0000-0000-000000000001', '0801-2020-00001', 'Miguel', 'Martinez', 'M', '2020-01-10', 1, true),
('50000000-0000-0000-0000-000000000002', '0801-2021-00002', 'Patricia', 'Rodriguez', 'F', '2021-02-11', 2, true),
('50000000-0000-0000-0000-000000000003', '0801-2022-00003', 'Miguel', 'Hernandez', 'M', '2022-03-12', 3, true),
('50000000-0000-0000-0000-000000000004', '0801-2023-00004', 'Rosa', 'Lopez', 'F', '2023-04-13', 4, true),
('50000000-0000-0000-0000-000000000005', '0801-2020-00005', 'Pedro', 'Garcia', 'M', '2020-05-14', 5, true),
('50000000-0000-0000-0000-000000000006', '0801-2021-00006', 'Rosa', 'Perez', 'F', '2021-06-15', 6, true),
('50000000-0000-0000-0000-000000000007', '0801-2022-00007', 'Jose', 'Sanchez', 'M', '2022-07-16', 7, true),
('50000000-0000-0000-0000-000000000008', '0801-2023-00008', 'Rosa', 'Ramirez', 'F', '2023-08-17', 8, true),
('50000000-0000-0000-0000-000000000009', '0801-2020-00009', 'Francisco', 'Torres', 'M', '2020-09-18', 9, true),
('50000000-0000-0000-0000-000000000010', '0801-2021-00010', 'Elena', 'Flores', 'F', '2021-01-10', 10, true);

-- 7) personal_salud
INSERT INTO public.personal_salud (usuario_id, codigo_empleado, municipio_id, activo, centro_salud_id) VALUES
('20000000-0000-0000-0000-000000000001', 'EMP-001', 1, true, 1),
('20000000-0000-0000-0000-000000000002', 'EMP-002', 2, true, 2),
('20000000-0000-0000-0000-000000000003', 'EMP-003', 3, true, 3),
('20000000-0000-0000-0000-000000000004', 'EMP-004', 4, true, 4),
('20000000-0000-0000-0000-000000000005', 'EMP-005', 5, true, 5),
('20000000-0000-0000-0000-000000000006', 'EMP-006', 6, true, 6),
('20000000-0000-0000-0000-000000000007', 'EMP-007', 7, true, 7),
('20000000-0000-0000-0000-000000000008', 'EMP-008', 8, true, 8),
('20000000-0000-0000-0000-000000000009', 'EMP-009', 9, true, 9),
('20000000-0000-0000-0000-000000000010', 'EMP-010', 10, true, 10),
('30000000-0000-0000-0000-000000000001', 'VAL-001', 1, true, 1),
('30000000-0000-0000-0000-000000000002', 'VAL-002', 3, true, 3),
('30000000-0000-0000-0000-000000000003', 'VAL-003', 4, true, 4),
('30000000-0000-0000-0000-000000000004', 'VAL-004', 5, true, 5),
('30000000-0000-0000-0000-000000000005', 'VAL-005', 6, true, 6),
('40000000-0000-0000-0000-000000000001', 'ADM-001', 1, true, 1);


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

-- 9) vacunas_catalogo
INSERT INTO public.vacunas_catalogo (id, nombre, descripcion, numero_dosis_total, intervalo_dias, edad_minima_dias, edad_maxima_dias, activo) VALUES
(1, 'BCG', 'Tuberculosis', 1, NULL, 0, 3, true),
(2, 'Hepatitis B', 'Hepatitis B', 3, 60, 0, NULL, true),
(3, 'Pentavalente', 'DPT + Hib + HepB', 3, 60, 60, NULL, true),
(4, 'Rotavirus', 'Rotavirus', 2, 60, 60, 240, true),
(5, 'Neumocócica', 'Streptococcus pneumoniae', 3, 60, 60, NULL, true),
(6, 'IPV', 'Polio inactivada', 2, 60, 60, NULL, true),
(7, 'OPV', 'Polio oral', 3, 60, 120, NULL, true),
(8, 'Influenza', 'Influenza estacional', 1, 365, 180, NULL, true),
(9, 'MMR', 'Sarampión, Paperas, Rubéola', 2, 1825, 365, NULL, true),
(10, 'Varicela', 'Varicela', 1, NULL, 365, NULL, true),
(11, 'DPT Refuerzo', 'Difteria, Pertusis, Tétanos', 1, NULL, 1460, NULL, true),
(12, 'Fiebre Amarilla', 'Fiebre Amarilla', 1, NULL, 270, NULL, true);

-- 10) usuarios_centros (vinculación de personal a centros)
INSERT INTO public.usuarios_centros (usuario_id, centro_salud_id, activo) VALUES
('20000000-0000-0000-0000-000000000001', 1, true),
('20000000-0000-0000-0000-000000000002', 2, true),
('20000000-0000-0000-0000-000000000003', 3, true),
('20000000-0000-0000-0000-000000000004', 4, true),
('20000000-0000-0000-0000-000000000005', 5, true),
('20000000-0000-0000-0000-000000000006', 6, true),
('20000000-0000-0000-0000-000000000007', 7, true),
('20000000-0000-0000-0000-000000000008', 8, true),
('20000000-0000-0000-0000-000000000009', 9, true),
('20000000-0000-0000-0000-000000000010', 10, true),
('30000000-0000-0000-0000-000000000001', 1, true),
('30000000-0000-0000-0000-000000000002', 3, true),
('30000000-0000-0000-0000-000000000003', 4, true),
('30000000-0000-0000-0000-000000000004', 5, true),
('30000000-0000-0000-0000-000000000005', 6, true),
('40000000-0000-0000-0000-000000000001', 1, true);


-- 11) infantes_centros (solicitudes de vinculación)
INSERT INTO public.infantes_centros (infante_id, centro_salud_id, estado, solicitado_por, solicitado_en, respondido_por, respondido_en, nota_respuesta) VALUES
('50000000-0000-0000-0000-000000000001', 1, 'aceptada', '10000000-0000-0000-0000-000000000001', '2026-06-01 09:00:00-06', '20000000-0000-0000-0000-000000000001', '2026-06-01 15:00:00-06', 'Vinculación aprobada'),
('50000000-0000-0000-0000-000000000002', 2, 'pendiente', '10000000-0000-0000-0000-000000000002', '2026-06-02 09:00:00-06', NULL, NULL, NULL),
('50000000-0000-0000-0000-000000000003', 3, 'aceptada', '10000000-0000-0000-0000-000000000003', '2026-06-03 09:00:00-06', '20000000-0000-0000-0000-000000000003', '2026-06-03 15:00:00-06', 'Vinculación aprobada'),
('50000000-0000-0000-0000-000000000004', 4, 'rechazada', '10000000-0000-0000-0000-000000000004', '2026-06-04 09:00:00-06', '20000000-0000-0000-0000-000000000004', '2026-06-04 15:00:00-06', 'No corresponde al centro'),
('50000000-0000-0000-0000-000000000005', 5, 'aceptada', '10000000-0000-0000-0000-000000000005', '2026-06-05 09:00:00-06', '20000000-0000-0000-0000-000000000005', '2026-06-05 15:00:00-06', 'Vinculación aprobada');

-- =====================================================================
-- 12) CARNET_VACUNACION - REGISTROS PARA INFANTE 1 (Miguel Martinez)
-- =====================================================================

-- BCG - Aplicada (completando el registro base)
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 1, 1, 'aplicada', '2026-01-10', '2026-01-12', NULL, '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-01-13 10:00:00-06', 1, 'BCG aplicada al nacer, sin complicaciones.', 1);

-- Hepatitis B (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 2, 1, 'aplicada', '2026-01-10', '2026-01-12', '2026-03-13', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-01-13 10:00:00-06', 1, 'BCG aplicada al nacer, sin complicaciones.', 1);

-- Hepatitis B (Dosis 2) - Pendiente de Verificación
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 2, 2, 'pendiente_verificacion', '2026-03-13', '2026-07-30', '2026-09-28', '20000000-0000-0000-0000-000000000002', NULL, NULL, 2, 'Segunda dosis de Hepatitis B aplicada en centro de salud.', 2);

-- Hepatitis B (Dosis 3) - Programada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 2, 3, 'no_aplicada', '2026-09-28', NULL, NULL, NULL, NULL, NULL, 2, 'Tercera dosis de Hepatitis B programada.', 2);

-- Pentavalente (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 3, 1, 'aplicada', '2026-03-01', '2026-03-02', '2026-05-01', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-03-03 09:00:00-06', 1, 'Primera dosis de Pentavalente.', 1);

-- Pentavalente (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 3, 2, 'aplicada', '2026-05-01', '2026-05-02', '2026-07-01', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-05-03 09:30:00-06', 1, 'Segunda dosis de Pentavalente.', 1);

-- Pentavalente (Dosis 3) - Pendiente de Verificación
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 3, 3, 'pendiente_verificacion', '2026-07-01', '2026-07-31', '2026-09-29', '20000000-0000-0000-0000-000000000002', NULL, NULL, 2, 'Tercera dosis de Pentavalente registrada, esperando validación.', 2);

-- Rotavirus (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 4, 1, 'aplicada', '2026-04-01', '2026-04-02', '2026-06-01', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-04-03 11:00:00-06', 1, 'Primera dosis de Rotavirus.', 1);

-- Rotavirus (Dosis 2) - Rechazada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, motivo_rechazo, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 4, 2, 'rechazada', '2026-06-01', '2026-06-02', NULL, '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000003', '2026-06-03 12:00:00-06', 2, 'Intento de segunda dosis de Rotavirus.', 'Edad del paciente supera el límite para esta dosis (mayor a 8 meses).', 2);

-- Neumocócica (Dosis 1) - Pendiente de Verificación
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 5, 1, 'pendiente_verificacion', '2026-05-14', '2026-08-01', '2026-10-01', '20000000-0000-0000-0000-000000000002', NULL, NULL, 2, 'Dosis de Neumocócica registrada.', 2);

-- Fiebre Amarilla - Programada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000001', 12, 1, 'no_aplicada', '2026-10-01', NULL, NULL, NULL, NULL, NULL, 1, 'Fiebre Amarilla programada.', 1);

-- =====================================================================
-- 13) CARNET_VACUNACION - REGISTROS PARA INFANTE 5 (Pedro Garcia)
-- =====================================================================

-- BCG - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 1, 1, 'aplicada', '2020-05-14', '2020-05-16', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-05-17 10:00:00-06', 5, 'BCG aplicada.', 5);

-- Hepatitis B (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 2, 1, 'aplicada', '2020-05-14', '2020-05-16', '2020-07-15', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-05-17 10:30:00-06', 5, 'Primera dosis Hepatitis B.', 5);

-- Hepatitis B (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 2, 2, 'aplicada', '2020-07-15', '2020-07-16', '2020-09-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-07-17 11:00:00-06', 5, 'Segunda dosis Hepatitis B.', 5);

-- Hepatitis B (Dosis 3) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 2, 3, 'aplicada', '2020-09-14', '2020-09-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-09-16 12:00:00-06', 5, 'Tercera dosis Hepatitis B. Esquema completo.', 5);

-- Pentavalente (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 3, 1, 'aplicada', '2020-07-15', '2020-07-16', '2020-09-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-07-17 11:30:00-06', 5, 'Primera dosis Pentavalente.', 5);

-- Pentavalente (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 3, 2, 'aplicada', '2020-09-14', '2020-09-15', '2020-11-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-09-16 12:30:00-06', 5, 'Segunda dosis Pentavalente.', 5);

-- Pentavalente (Dosis 3) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 3, 3, 'aplicada', '2020-11-14', '2020-11-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-11-16 13:00:00-06', 5, 'Tercera dosis Pentavalente. Esquema completo.', 5);

-- Rotavirus (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 4, 1, 'aplicada', '2020-07-15', '2020-07-16', '2020-09-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-07-17 13:30:00-06', 5, 'Primera dosis Rotavirus.', 5);

-- Rotavirus (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 4, 2, 'aplicada', '2020-09-14', '2020-09-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-09-16 14:00:00-06', 5, 'Segunda dosis Rotavirus. Esquema completo.', 5);

-- Neumocócica (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 5, 1, 'aplicada', '2020-07-15', '2020-07-16', '2020-09-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-07-17 14:30:00-06', 5, 'Primera dosis Neumocócica.', 5);

-- Neumocócica (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 5, 2, 'aplicada', '2020-09-14', '2020-09-15', '2020-11-14', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-09-16 15:00:00-06', 5, 'Segunda dosis Neumocócica.', 5);

-- Neumocócica (Dosis 3) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 5, 3, 'aplicada', '2020-11-14', '2020-11-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-11-16 15:30:00-06', 5, 'Tercera dosis Neumocócica. Esquema completo.', 5);

-- IPV (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 6, 1, 'aplicada', '2020-07-16', '2020-07-17', '2020-09-16', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-07-18 10:00:00-06', 5, 'Primera dosis IPV.', 5);

-- IPV (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 6, 2, 'aplicada', '2020-09-16', '2020-09-17', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2020-09-18 10:30:00-06', 5, 'Segunda dosis IPV. Esquema completo.', 5);

-- OPV (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 7, 1, 'aplicada', '2021-01-15', '2021-01-16', '2021-03-17', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2021-01-17 11:00:00-06', 5, 'Primera dosis OPV (refuerzo).', 5);

-- OPV (Dosis 2) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 7, 2, 'aplicada', '2021-03-17', '2021-03-18', '2021-05-17', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2021-03-19 11:30:00-06', 5, 'Segunda dosis OPV (refuerzo).', 5);

-- OPV (Dosis 3) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 7, 3, 'aplicada', '2021-05-17', '2021-05-18', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2021-05-19 12:00:00-06', 5, 'Tercera dosis OPV. Esquema completo.', 5);

-- MMR (Dosis 1) - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 9, 1, 'aplicada', '2021-05-14', '2021-05-15', '2026-05-15', '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2021-05-16 13:00:00-06', 5, 'Primera dosis MMR.', 5);

-- MMR (Dosis 2) - Programada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 9, 2, 'no_aplicada', '2026-05-15', NULL, NULL, NULL, NULL, NULL, 5, 'Segunda dosis MMR (refuerzo escolar).', 5);

-- DPT Refuerzo - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 11, 1, 'aplicada', '2024-05-14', '2024-05-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2024-05-16 14:00:00-06', 5, 'Refuerzo DPT aplicado.', 5);

-- Fiebre Amarilla - Aplicada
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000005', 12, 1, 'aplicada', '2021-02-14', '2021-02-15', NULL, '20000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000005', '2021-02-16 14:30:00-06', 5, 'Fiebre Amarilla aplicada.', 5);




-- =====================================================================
-- 14) REGISTROS ADICIONALES PARA OTROS INFANTES (completando datos)
-- =====================================================================

-- Infante 2: Patricia Rodriguez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000002', 2, 1, 'aplicada', '2026-02-10', '2026-02-12', '2026-04-13', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', '2026-02-13 10:00:00-06', 2, 'Primera dosis Hepatitis B aplicada.', 2);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000002', 3, 1, 'pendiente_verificacion', '2026-07-01', '2026-07-01', NULL, '20000000-0000-0000-0000-000000000002', NULL, NULL, 3, 'Pendiente de validación - Pentavalente', 2);

-- Infante 3: Miguel Hernandez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000003', 3, 1, 'no_aplicada', '2026-03-10', NULL, NULL, NULL, NULL, NULL, 3, 'Vacuna programada - Pentavalente', 3);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000003', 2, 1, 'pendiente_verificacion', '2026-07-02', '2026-07-02', NULL, '20000000-0000-0000-0000-000000000003', NULL, NULL, 4, 'Pendiente de validación - Hepatitis B', 3);

-- Infante 4: Rosa Lopez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000004', 4, 1, 'pendiente_verificacion', '2026-04-10', NULL, NULL, '20000000-0000-0000-0000-000000000004', NULL, NULL, 4, 'Pendiente de validación - Rotavirus', 4);

-- Infante 6: Rosa Perez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000006', 6, 1, 'no_aplicada', '2026-06-10', NULL, NULL, NULL, NULL, NULL, 6, 'Vacuna programada - IPV', 6);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000006', 7, 1, 'pendiente_verificacion', '2026-07-04', '2026-07-04', NULL, '20000000-0000-0000-0000-000000000006', NULL, NULL, 7, 'Pendiente de validación - OPV', 6);

-- Infante 7: Jose Sanchez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000007', 7, 1, 'aplicada', '2026-07-10', '2026-07-12', NULL, '20000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000002', '2026-07-13 10:00:00-06', 7, 'OPV aplicada', 7);

-- Infante 8: Rosa Ramirez - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, motivo_rechazo, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000008', 8, 1, 'rechazada', '2026-08-10', NULL, NULL, '20000000-0000-0000-0000-000000000008', '30000000-0000-0000-0000-000000000003', NULL, 8, 'Rechazada', 'No cumple edad mínima', 8);

-- Infante 9: Francisco Torres - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000009', 9, 1, 'aplicada', '2026-09-10', '2026-09-12', NULL, '20000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000004', '2026-09-13 10:00:00-06', 9, 'MMR aplicada', 9);

-- Infante 10: Elena Flores - Vacunas existentes
INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES
('50000000-0000-0000-0000-000000000010', 10, 1, 'no_aplicada', '2026-01-10', NULL, NULL, NULL, NULL, NULL, 10, 'Vacuna programada - Varicela', 10);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, 
 fecha_proxima_dosis, registrado_por, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES 
('50000000-0000-0000-0000-000000000001', 6, 1, 'pendiente_verificacion', 
 '2026-08-15', '2026-08-04', '2026-10-03', 
 '20000000-0000-0000-0000-000000000001', 1, 
 'IPV Dosis 1 - Aplicada en Centro de Salud Comayagüela', 1);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, 
 fecha_proxima_dosis, registrado_por, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES 
('50000000-0000-0000-0000-000000000002', 3, 2, 'pendiente_verificacion', 
 '2026-08-10', '2026-08-04', '2026-10-03', 
 '20000000-0000-0000-0000-000000000001', 1, 
 'Pentavalente Dosis 1 - Pendiente de validación', 1);

INSERT INTO public.carnet_vacunacion 
(infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, 
 fecha_proxima_dosis, registrado_por, municipio_aplicacion_id, observaciones, centro_aplicacion_id)
VALUES 
('50000000-0000-0000-0000-000000000003', 4, 1, 'pendiente_verificacion', 
 '2026-08-12', '2026-08-04', '2026-10-03', 
 '20000000-0000-0000-0000-000000000001', 1, 
 'Rotavirus Dosis 1 - Aplicada en Centro de Salud Comayagüela', 1);

-- =====================================================================
-- 15) DELEGACIONES_QR
-- =====================================================================
INSERT INTO public.delegaciones_qr (tutor_id, infante_id, qr_token_hash, expira_en, usado) VALUES
('10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'qrhash_1000abcdef', '2026-08-10 12:00:00-06', true),
('10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 'qrhash_1001abcdef', '2026-08-11 12:00:00-06', false),
('10000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', 'qrhash_1002abcdef', '2026-08-12 12:00:00-06', false),
('10000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004', 'qrhash_1003abcdef', '2026-08-13 12:00:00-06', true),
('10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005', 'qrhash_1004abcdef', '2026-08-14 12:00:00-06', false),
('10000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000006', 'qrhash_1005abcdef', '2026-08-15 12:00:00-06', false),
('10000000-0000-0000-0000-000000000007', '50000000-0000-0000-0000-000000000007', 'qrhash_1006abcdef', '2026-08-16 12:00:00-06', true),
('10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008', 'qrhash_1007abcdef', '2026-08-17 12:00:00-06', false),
('10000000-0000-0000-0000-000000000009', '50000000-0000-0000-0000-000000000009', 'qrhash_1008abcdef', '2026-08-18 12:00:00-06', false),
('10000000-0000-0000-0000-000000000010', '50000000-0000-0000-0000-000000000010', 'qrhash_1009abcdef', '2026-08-19 12:00:00-06', true);

-- =====================================================================
-- 16) INTENTOS_LOGIN
-- =====================================================================
INSERT INTO public.intentos_login (numero_identidad, ip_address, exitoso) VALUES
('080119801000', '190.10.0.100', false),
('080119811001', '190.10.1.101', true),
('080119821002', '190.10.2.102', true),
('080119831003', '190.10.3.103', true),
('080119841004', '190.10.4.104', false),
('080119851005', '190.10.5.105', true),
('080119861006', '190.10.6.106', true),
('080119871007', '190.10.7.107', true),
('080119881008', '190.10.8.108', false),
('080119891009', '190.10.9.109', true);

-- =====================================================================
-- 17) NOTIFICACIONES
-- =====================================================================
INSERT INTO public.notificaciones (usuario_id, infante_id, vacuna_id, canal, mensaje, estado, programada_para, enviada_en, tipo, infante_centro_id) VALUES
('10000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 1, 'push', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-01 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', 2, 'sms', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-02 08:00:00-06', '2026-07-02 09:00:00-06', 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000003', 3, 'push', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-03 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000004', 4, 'sms', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-04 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005', 5, 'push', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-05 08:00:00-06', '2026-07-05 09:00:00-06', 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000006', '50000000-0000-0000-0000-000000000006', 6, 'sms', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-06 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000007', '50000000-0000-0000-0000-000000000007', 7, 'push', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-07 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000008', '50000000-0000-0000-0000-000000000008', 8, 'sms', 'Recordatorio: dosis próxima a vencer', 'enviada', '2026-07-08 08:00:00-06', '2026-07-08 09:00:00-06', 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000009', '50000000-0000-0000-0000-000000000009', 9, 'push', 'Recordatorio: dosis próxima a vencer', 'fallida', '2026-07-09 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000010', '50000000-0000-0000-0000-000000000010', 10, 'sms', 'Recordatorio: dosis próxima a vencer', 'pendiente', '2026-07-10 08:00:00-06', NULL, 'vacuna_proxima', NULL),
('10000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000002', NULL, 'push', 'Su solicitud de vinculación está pendiente de respuesta', 'enviada', '2026-06-02 09:05:00-06', '2026-06-02 09:05:00-06', 'solicitud_vinculacion', null),
('10000000-0000-0000-0000-000000000005', '50000000-0000-0000-0000-000000000005', NULL, 'push', 'Su vinculación con el centro de salud fue revocada', 'enviada', '2026-06-09 10:05:00-06', '2026-06-09 10:05:00-06', 'vinculacion_rechazada', null);

-- =====================================================================
-- 18) OTP_SMS
-- =====================================================================
INSERT INTO public.otp_sms (usuario_id, codigo_hash, expira_en, usado, intentos, max_intentos) VALUES
('10000000-0000-0000-0000-000000000001', 'otp_hash_2000', '2026-07-01 10:30:00-06', true, 0, 5),
('10000000-0000-0000-0000-000000000002', 'otp_hash_2001', '2026-07-02 10:30:00-06', false, 1, 5),
('10000000-0000-0000-0000-000000000003', 'otp_hash_2002', '2026-07-03 10:30:00-06', true, 2, 5),
('10000000-0000-0000-0000-000000000004', 'otp_hash_2003', '2026-07-04 10:30:00-06', false, 3, 5),
('10000000-0000-0000-0000-000000000005', 'otp_hash_2004', '2026-07-05 10:30:00-06', true, 4, 5),
('10000000-0000-0000-0000-000000000006', 'otp_hash_2005', '2026-07-06 10:30:00-06', false, 0, 5),
('10000000-0000-0000-0000-000000000007', 'otp_hash_2006', '2026-07-07 10:30:00-06', true, 1, 5),
('10000000-0000-0000-0000-000000000008', 'otp_hash_2007', '2026-07-08 10:30:00-06', false, 2, 5),
('10000000-0000-0000-0000-000000000009', 'otp_hash_2008', '2026-07-09 10:30:00-06', true, 3, 5),
('10000000-0000-0000-0000-000000000010', 'otp_hash_2009', '2026-07-10 10:30:00-06', false, 4, 5);

-- =====================================================================
-- 19) REGISTROS_OFFLINE
-- =====================================================================
INSERT INTO public.registros_offline (personal_salud_id, payload, estado_sync, intentos_sync, error_detalle, sincronizado_en) VALUES
('20000000-0000-0000-0000-000000000001', '{"infante_id":"50000000-0000-0000-0000-000000000001","vacuna_id":1,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
('20000000-0000-0000-0000-000000000002', '{"infante_id":"50000000-0000-0000-0000-000000000002","vacuna_id":2,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-02 11:00:00-06'),
('20000000-0000-0000-0000-000000000003', '{"infante_id":"50000000-0000-0000-0000-000000000003","vacuna_id":3,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
('20000000-0000-0000-0000-000000000004', '{"infante_id":"50000000-0000-0000-0000-000000000004","vacuna_id":4,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
('20000000-0000-0000-0000-000000000005', '{"infante_id":"50000000-0000-0000-0000-000000000005","vacuna_id":5,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-05 11:00:00-06'),
('20000000-0000-0000-0000-000000000006', '{"infante_id":"50000000-0000-0000-0000-000000000006","vacuna_id":6,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
('20000000-0000-0000-0000-000000000007', '{"infante_id":"50000000-0000-0000-0000-000000000007","vacuna_id":7,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL),
('20000000-0000-0000-0000-000000000008', '{"infante_id":"50000000-0000-0000-0000-000000000008","vacuna_id":8,"observacion":"registro offline de prueba"}'::jsonb, 'sincronizado', 1, NULL, '2026-07-08 11:00:00-06'),
('20000000-0000-0000-0000-000000000009', '{"infante_id":"50000000-0000-0000-0000-000000000009","vacuna_id":9,"observacion":"registro offline de prueba"}'::jsonb, 'error', 2, 'Timeout de red', NULL),
('20000000-0000-0000-0000-000000000010', '{"infante_id":"50000000-0000-0000-0000-000000000010","vacuna_id":10,"observacion":"registro offline de prueba"}'::jsonb, 'pendiente', 0, NULL, NULL);

-- =====================================================================
-- 20) SESIONES
-- =====================================================================
INSERT INTO public.sesiones (usuario_id, token_hash, ip_address, user_agent, expira_en) VALUES
('10000000-0000-0000-0000-000000000001', 'token_hash_3000', '190.10.0.50', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-01 23:59:00-06'),
('10000000-0000-0000-0000-000000000002', 'token_hash_3001', '190.10.1.51', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-02 23:59:00-06'),
('10000000-0000-0000-0000-000000000003', 'token_hash_3002', '190.10.2.52', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-03 23:59:00-06'),
('10000000-0000-0000-0000-000000000004', 'token_hash_3003', '190.10.3.53', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-04 23:59:00-06'),
('10000000-0000-0000-0000-000000000005', 'token_hash_3004', '190.10.4.54', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-05 23:59:00-06'),
('10000000-0000-0000-0000-000000000006', 'token_hash_3005', '190.10.5.55', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-06 23:59:00-06'),
('10000000-0000-0000-0000-000000000007', 'token_hash_3006', '190.10.6.56', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-07 23:59:00-06'),
('10000000-0000-0000-0000-000000000008', 'token_hash_3007', '190.10.7.57', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-08 23:59:00-06'),
('10000000-0000-0000-0000-000000000009', 'token_hash_3008', '190.10.8.58', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-09 23:59:00-06'),
('10000000-0000-0000-0000-000000000010', 'token_hash_3009', '190.10.9.59', 'Mozilla/5.0 (Android 14; App VacunasHN)', '2026-08-10 23:59:00-06');

-- =====================================================================
-- 21) ACTUALIZAR SECUENCIAS
-- =====================================================================
SELECT setval('public.departamentos_id_seq', 10, true);
SELECT setval('public.municipios_id_seq', 10, true);
SELECT setval('public.idiomas_id_seq', 8, true);
SELECT setval('public.centros_salud_id_seq', 10, true);
SELECT setval('public.tutores_infante_id_seq', 10, true);
SELECT setval('public.vacunas_catalogo_id_seq', 12, true);
SELECT setval('public.usuarios_centros_id_seq', 16, true);
SELECT setval('public.infantes_centros_id_seq', 5, true);
SELECT setval('public.intentos_login_id_seq', 10, true);
SELECT setval('public.notificaciones_id_seq', 12, true);
SELECT setval('public.otp_sms_id_seq', 10, true);
SELECT setval('public.carnet_vacunacion_id_seq', 50, true);