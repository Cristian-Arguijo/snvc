--
-- PostgreSQL database dump
--

\restrict Sh0MOHwcO1gtfV90DT3Mbu6p5DVq2FeHLHHmiiLKFENOCefxIcQSnL62fI8RSXd

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

-- Started on 2026-07-31 18:32:39

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 6162 (class 0 OID 17493)
-- Dependencies: 227
-- Data for Name: departamentos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departamentos (id, nombre) FROM stdin;
1	Francisco Morazán
2	Cortés
3	Atlántida
4	Choluteca
5	Comayagua
6	Copán
7	El Paraíso
8	Olancho
9	Santa Bárbara
10	Yoro
\.


--
-- TOC entry 6164 (class 0 OID 17504)
-- Dependencies: 229
-- Data for Name: municipios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.municipios (id, nombre, departamento_id) FROM stdin;
1	Tegucigalpa	1
2	San Pedro Sula	2
3	La Ceiba	3
4	Choluteca	4
5	Comayagua	5
6	Santa Rosa de Copán	6
7	Danlí	7
8	Juticalpa	8
9	Santa Bárbara	9
10	Yoro	10
\.


--
-- TOC entry 6187 (class 0 OID 17980)
-- Dependencies: 252
-- Data for Name: centros_salud; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.centros_salud (id, nombre, codigo, tipo, direccion, telefono, municipio_id, activo, creado_en) FROM stdin;
1	Centro de Salud Comayagüela	CS-001	CESAMO	Barrio Belén, Comayagüela	22201001	1	t	2026-07-13 02:36:06.629924-06
2	Hospital Escuela	CS-002	Hospital	Bulevar Suyapa	22201002	2	t	2026-07-13 02:36:06.629924-06
3	Clínica Materno Infantil	CS-003	Clínica	Barrio El Iman, La Ceiba	22201003	3	t	2026-07-13 02:36:06.629924-06
4	Centro de Salud San Pedro Sula Sur	CS-004	CESAMO	Col. Rivera Hernández	22201004	4	t	2026-07-13 02:36:06.629924-06
5	Hospital Regional Atlántida	CS-005	Hospital	Barrio Los Andes, Comayagua	22201005	5	t	2026-07-13 02:36:06.629924-06
6	Centro de Salud Choluteca Centro	CS-006	CESAMO	Barrio Casería, Choluteca	22201006	6	t	2026-07-13 02:36:06.629924-06
7	Hospital Santa Teresita	CS-007	Hospital	Barrio El Centro, Danlí	22201007	7	t	2026-07-13 02:36:06.629924-06
8	Centro de Salud Danlí	CS-008	CESAMO	Col. Las Colinas, Danlí	22201008	8	t	2026-07-13 02:36:06.629924-06
9	Hospital San Marcos de Ocotepeque	CS-009	Hospital	Barrio Centro, Santa Bárbara	22201009	9	t	2026-07-13 02:36:06.629924-06
10	Centro de Salud Yoro	CS-010	CESAMO	Barrio El Progreso, Yoro	22201010	10	t	2026-07-13 02:36:06.629924-06
\.


--
-- TOC entry 6168 (class 0 OID 17544)
-- Dependencies: 233
-- Data for Name: idiomas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.idiomas (id, codigo, nombre) FROM stdin;
1	es        	Español
10	eng       	Inglés
\.


--
-- TOC entry 6176 (class 0 OID 17689)
-- Dependencies: 241
-- Data for Name: infantes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.infantes (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, municipio_id, activo, actualizado_en) FROM stdin;
29c3bee9-8cfb-44bf-a834-652f57ccde75	0801-2020-00001	Sofía	Romero Mendoza	F	2020-05-15	1	t	2026-07-13 14:26:12.006031-06
\.


--
-- TOC entry 6169 (class 0 OID 17567)
-- Dependencies: 234
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuarios (id, numero_identidad, nombres, apellidos, sexo, fecha_nacimiento, telefono, direccion, municipio_id, rol, idioma_id, contrasena_hash, activo, actualizado_en) FROM stdin;
065ebaad-f5f8-43ee-8e49-7d33c11572c5	1801-2004-02052	Jafet Eli	Romero Aguilar	O	2026-07-13	33773865	\N	\N	padre_encargado	\N	$2b$10$BEA3VOpaG7H.Z906nfX0EuhKc1NQ5rYKXz/wSVcOLaX/zvqeMHK66	t	2026-07-13 14:13:14.56608-06
3a9edb2d-18ea-4f2e-87eb-db8d5575d2e2	1801-2004-02053	Eli Jafet	Romero Aguilar	M	2007-06-15	33773866	\N	\N	padre_encargado	\N	$2b$10$1BEsLzyDGDqikysnfejmXuqSstFs9/tpYshb5vsd.tsv6w7rXACZa	t	2026-07-16 17:30:02.999034-06
f3822f6c-92e6-47aa-aa4a-6805c4b68937	0801-1980-00099	Admin	Operativo	O	1980-01-15	+504 9999-9999	\N	\N	administrador	\N	$2b$10$TC14xhjIF186AJtXTfh5.OUZOL/uNpK4nvI/fhVxoIZ.Zws/U/phi	t	2026-07-30 19:44:37.847942-06
1e6fdab1-de5c-473d-bcd3-0a8d79d64a91	1802-2004-02052	Sharon	Villeda	F	2006-08-29	77778888	\N	\N	personal_salud	\N	$2b$10$jJ0gEXRqvSzdgR7kM9RNs.zLt3deQ3cWVouIkhbuS.QcTnvswdy.O	t	2026-07-31 17:27:09.471107-06
\.


--
-- TOC entry 6166 (class 0 OID 17523)
-- Dependencies: 231
-- Data for Name: vacunas_catalogo; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vacunas_catalogo (id, nombre, descripcion, numero_dosis_total, intervalo_dias, edad_minima_dias, edad_maxima_dias, activo) FROM stdin;
1	BCG	Tuberculosis	1	\N	0	3	t
2	Hepatitis B	Hepatitis B	3	60	0	\N	t
3	Pentavalente	DPT + Hib + HepB	3	60	60	\N	t
4	Rotavirus	Rotavirus	2	60	60	240	t
5	Neumocócica	Streptococcus pneumoniae	3	60	60	\N	t
6	IPV	Polio inactivada	2	60	60	\N	t
7	OPV	Polio oral	3	60	120	\N	t
8	Influenza	Influenza estacional	1	365	180	\N	t
9	MMR	Sarampión, Paperas, Rubéola	2	1825	365	\N	t
10	Varicela	Varicela	1	\N	365	\N	t
11	DPT Refuerzo	Difteria, Pertusis, Tétanos	1	\N	1460	\N	t
12	Fiebre Amarilla	Fiebre Amarilla	1	\N	270	\N	t
\.


--
-- TOC entry 6181 (class 0 OID 17782)
-- Dependencies: 246
-- Data for Name: carnet_vacunacion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.carnet_vacunacion (id, infante_id, vacuna_id, numero_dosis, estado, fecha_programada, fecha_aplicada, fecha_proxima_dosis, registrado_por, validado_por, fecha_validacion, motivo_rechazo, municipio_aplicacion_id, observaciones, centro_aplicacion_id, actualizado_en) FROM stdin;
\.


--
-- TOC entry 6179 (class 0 OID 17742)
-- Dependencies: 244
-- Data for Name: delegaciones_qr; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.delegaciones_qr (id, tutor_id, infante_id, qr_token_hash, expira_en, usado) FROM stdin;
\.


--
-- TOC entry 6189 (class 0 OID 18010)
-- Dependencies: 254
-- Data for Name: infantes_centros; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.infantes_centros (id, infante_id, centro_salud_id, estado, solicitado_por, solicitado_en, respondido_por, respondido_en, nota_respuesta) FROM stdin;
11	29c3bee9-8cfb-44bf-a834-652f57ccde75	1	aceptada	065ebaad-f5f8-43ee-8e49-7d33c11572c5	2026-07-13 14:29:18.999054-06	\N	\N	\N
\.


--
-- TOC entry 6174 (class 0 OID 17654)
-- Dependencies: 239
-- Data for Name: intentos_login; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.intentos_login (id, numero_identidad, ip_address, exitoso) FROM stdin;
\.


--
-- TOC entry 6183 (class 0 OID 17842)
-- Dependencies: 248
-- Data for Name: notificaciones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notificaciones (id, usuario_id, infante_id, vacuna_id, canal, mensaje, estado, programada_para, enviada_en, tipo, infante_centro_id) FROM stdin;
\.


--
-- TOC entry 6172 (class 0 OID 17630)
-- Dependencies: 237
-- Data for Name: otp_sms; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.otp_sms (id, usuario_id, codigo_hash, expira_en, usado, intentos, max_intentos) FROM stdin;
13	065ebaad-f5f8-43ee-8e49-7d33c11572c5	$2b$10$1egjIPwdtl3GNKmNsf2ZJ.21TS3OUssDD.QdUcn2m4g/AlwcxhOMm	2026-07-13 14:23:04.940813-06	t	0	5
15	3a9edb2d-18ea-4f2e-87eb-db8d5575d2e2	$2b$10$fKAysp40rTtg5LZHF.jGZ.FXuhEoBw1FwnypYl5Yk/5Rwx1qY808i	2026-07-16 17:39:53.164679-06	t	0	5
\.


--
-- TOC entry 6170 (class 0 OID 17606)
-- Dependencies: 235
-- Data for Name: personal_salud; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.personal_salud (usuario_id, codigo_empleado, municipio_id, activo, centro_salud_id) FROM stdin;
f3822f6c-92e6-47aa-aa4a-6805c4b68937	ADM-001	1	t	1
1e6fdab1-de5c-473d-bcd3-0a8d79d64a91	ENF-002	\N	t	1
\.


--
-- TOC entry 6184 (class 0 OID 17881)
-- Dependencies: 249
-- Data for Name: registros_offline; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.registros_offline (id, personal_salud_id, payload, estado_sync, intentos_sync, error_detalle, sincronizado_en) FROM stdin;
\.


--
-- TOC entry 6175 (class 0 OID 17668)
-- Dependencies: 240
-- Data for Name: sesiones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sesiones (id, usuario_id, token_hash, ip_address, user_agent, expira_en) FROM stdin;
\.


--
-- TOC entry 5878 (class 0 OID 16729)
-- Dependencies: 222
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- TOC entry 6178 (class 0 OID 17717)
-- Dependencies: 243
-- Data for Name: tutores_infante; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tutores_infante (id, usuario_id, infante_id) FROM stdin;
11	065ebaad-f5f8-43ee-8e49-7d33c11572c5	29c3bee9-8cfb-44bf-a834-652f57ccde75
\.


--
-- TOC entry 6191 (class 0 OID 18051)
-- Dependencies: 256
-- Data for Name: usuarios_centros; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuarios_centros (id, usuario_id, centro_salud_id, activo, vinculado_en) FROM stdin;
\.


--
-- TOC entry 6197 (class 0 OID 0)
-- Dependencies: 245
-- Name: carnet_vacunacion_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.carnet_vacunacion_id_seq', 10, true);


--
-- TOC entry 6198 (class 0 OID 0)
-- Dependencies: 251
-- Name: centros_salud_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.centros_salud_id_seq', 10, true);


--
-- TOC entry 6199 (class 0 OID 0)
-- Dependencies: 226
-- Name: departamentos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departamentos_id_seq', 10, true);


--
-- TOC entry 6200 (class 0 OID 0)
-- Dependencies: 232
-- Name: idiomas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.idiomas_id_seq', 10, true);


--
-- TOC entry 6201 (class 0 OID 0)
-- Dependencies: 253
-- Name: infantes_centros_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.infantes_centros_id_seq', 11, true);


--
-- TOC entry 6202 (class 0 OID 0)
-- Dependencies: 238
-- Name: intentos_login_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.intentos_login_id_seq', 10, true);


--
-- TOC entry 6203 (class 0 OID 0)
-- Dependencies: 228
-- Name: municipios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.municipios_id_seq', 10, true);


--
-- TOC entry 6204 (class 0 OID 0)
-- Dependencies: 247
-- Name: notificaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notificaciones_id_seq', 12, true);


--
-- TOC entry 6205 (class 0 OID 0)
-- Dependencies: 236
-- Name: otp_sms_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.otp_sms_id_seq', 15, true);


--
-- TOC entry 6206 (class 0 OID 0)
-- Dependencies: 242
-- Name: tutores_infante_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tutores_infante_id_seq', 11, true);


--
-- TOC entry 6207 (class 0 OID 0)
-- Dependencies: 255
-- Name: usuarios_centros_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuarios_centros_id_seq', 10, true);


--
-- TOC entry 6208 (class 0 OID 0)
-- Dependencies: 230
-- Name: vacunas_catalogo_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vacunas_catalogo_id_seq', 12, true);


-- Completed on 2026-07-31 18:32:39

--
-- PostgreSQL database dump complete
--

\unrestrict Sh0MOHwcO1gtfV90DT3Mbu6p5DVq2FeHLHHmiiLKFENOCefxIcQSnL62fI8RSXd

