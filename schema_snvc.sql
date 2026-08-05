--
-- PostgreSQL database dump
--

\restrict 8Cc7q4e3Vanqp60yNODA8DPTKvL9TnYAlXwCLV8TicdOXAtOdaozPN0vef7WGIi

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

-- Started on 2026-07-31 18:33:15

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
-- TOC entry 3 (class 3079 OID 16410)
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- TOC entry 6215 (class 0 OID 0)
-- Dependencies: 3
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


--
-- TOC entry 2 (class 3079 OID 16399)
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- TOC entry 6216 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- TOC entry 1723 (class 1247 OID 17829)
-- Name: canal_notificacion; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.canal_notificacion AS ENUM (
    'push',
    'sms'
);


ALTER TYPE public.canal_notificacion OWNER TO postgres;

--
-- TOC entry 1726 (class 1247 OID 17834)
-- Name: estado_notificacion; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.estado_notificacion AS ENUM (
    'pendiente',
    'enviada',
    'fallida'
);


ALTER TYPE public.estado_notificacion OWNER TO postgres;

--
-- TOC entry 1732 (class 1247 OID 17875)
-- Name: estado_sincronizacion; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.estado_sincronizacion AS ENUM (
    'pendiente',
    'sincronizado',
    'error'
);


ALTER TYPE public.estado_sincronizacion OWNER TO postgres;

--
-- TOC entry 1717 (class 1247 OID 17770)
-- Name: estado_vacuna; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.estado_vacuna AS ENUM (
    'no_aplicada',
    'proxima',
    'pendiente_verificacion',
    'aplicada',
    'rechazada'
);


ALTER TYPE public.estado_vacuna OWNER TO postgres;

--
-- TOC entry 1690 (class 1247 OID 17558)
-- Name: rol_usuario; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.rol_usuario AS ENUM (
    'padre_encargado',
    'personal_salud',
    'personal_validacion',
    'administrador'
);


ALTER TYPE public.rol_usuario OWNER TO postgres;

--
-- TOC entry 604 (class 1255 OID 17968)
-- Name: set_actualizado_en(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.set_actualizado_en() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.set_actualizado_en() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 246 (class 1259 OID 17782)
-- Name: carnet_vacunacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.carnet_vacunacion (
    id bigint NOT NULL,
    infante_id uuid NOT NULL,
    vacuna_id integer NOT NULL,
    numero_dosis smallint DEFAULT 1 NOT NULL,
    estado public.estado_vacuna DEFAULT 'no_aplicada'::public.estado_vacuna NOT NULL,
    fecha_programada date,
    fecha_aplicada date,
    fecha_proxima_dosis date,
    registrado_por uuid,
    validado_por uuid,
    fecha_validacion timestamp with time zone,
    motivo_rechazo text,
    municipio_aplicacion_id integer,
    observaciones text,
    centro_aplicacion_id integer,
    actualizado_en timestamp with time zone DEFAULT now()
);


ALTER TABLE public.carnet_vacunacion OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 17781)
-- Name: carnet_vacunacion_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.carnet_vacunacion_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.carnet_vacunacion_id_seq OWNER TO postgres;

--
-- TOC entry 6217 (class 0 OID 0)
-- Dependencies: 245
-- Name: carnet_vacunacion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.carnet_vacunacion_id_seq OWNED BY public.carnet_vacunacion.id;


--
-- TOC entry 252 (class 1259 OID 17980)
-- Name: centros_salud; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.centros_salud (
    id integer NOT NULL,
    nombre character varying(200) NOT NULL,
    codigo character varying(50) NOT NULL,
    tipo character varying(50),
    direccion text,
    telefono character varying(20),
    municipio_id integer,
    activo boolean DEFAULT true NOT NULL,
    creado_en timestamp with time zone DEFAULT now()
);


ALTER TABLE public.centros_salud OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 17979)
-- Name: centros_salud_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.centros_salud_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.centros_salud_id_seq OWNER TO postgres;

--
-- TOC entry 6218 (class 0 OID 0)
-- Dependencies: 251
-- Name: centros_salud_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.centros_salud_id_seq OWNED BY public.centros_salud.id;


--
-- TOC entry 227 (class 1259 OID 17493)
-- Name: departamentos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departamentos (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL
);


ALTER TABLE public.departamentos OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 17689)
-- Name: infantes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.infantes (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    numero_identidad character varying(20),
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    sexo character(1) NOT NULL,
    fecha_nacimiento date NOT NULL,
    municipio_id integer,
    activo boolean DEFAULT true NOT NULL,
    actualizado_en timestamp with time zone DEFAULT now(),
    CONSTRAINT infantes_sexo_check CHECK ((sexo = ANY (ARRAY['M'::bpchar, 'F'::bpchar, 'O'::bpchar])))
);


ALTER TABLE public.infantes OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 17504)
-- Name: municipios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.municipios (
    id integer NOT NULL,
    nombre character varying(150) NOT NULL,
    departamento_id integer NOT NULL
);


ALTER TABLE public.municipios OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 17523)
-- Name: vacunas_catalogo; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vacunas_catalogo (
    id integer NOT NULL,
    nombre character varying(150) NOT NULL,
    descripcion text,
    numero_dosis_total smallint DEFAULT 1 NOT NULL,
    intervalo_dias integer,
    edad_minima_dias integer DEFAULT 0 NOT NULL,
    edad_maxima_dias integer,
    activo boolean DEFAULT true NOT NULL
);


ALTER TABLE public.vacunas_catalogo OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 17903)
-- Name: cobertura_vacunacion_municipio; Type: MATERIALIZED VIEW; Schema: public; Owner: postgres
--

CREATE MATERIALIZED VIEW public.cobertura_vacunacion_municipio AS
 SELECT m.id AS municipio_id,
    m.nombre AS municipio,
    d.nombre AS departamento,
    vc.id AS vacuna_id,
    vc.nombre AS vacuna,
    count(DISTINCT i.id) AS total_infantes,
    count(DISTINCT cv.infante_id) FILTER (WHERE (cv.estado = 'aplicada'::public.estado_vacuna)) AS vacunados,
    round((((count(DISTINCT cv.infante_id) FILTER (WHERE (cv.estado = 'aplicada'::public.estado_vacuna)))::numeric * 100.0) / (NULLIF(count(DISTINCT i.id), 0))::numeric), 2) AS porcentaje_cobertura
   FROM ((((public.municipios m
     JOIN public.departamentos d ON ((d.id = m.departamento_id)))
     JOIN public.infantes i ON ((i.municipio_id = m.id)))
     JOIN public.vacunas_catalogo vc ON (true))
     LEFT JOIN public.carnet_vacunacion cv ON (((cv.infante_id = i.id) AND (cv.vacuna_id = vc.id))))
  GROUP BY m.id, m.nombre, d.nombre, vc.id, vc.nombre
  WITH NO DATA;


ALTER MATERIALIZED VIEW public.cobertura_vacunacion_municipio OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 17742)
-- Name: delegaciones_qr; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.delegaciones_qr (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    tutor_id uuid NOT NULL,
    infante_id uuid NOT NULL,
    qr_token_hash character varying(255) NOT NULL,
    expira_en timestamp with time zone NOT NULL,
    usado boolean DEFAULT false NOT NULL
);


ALTER TABLE public.delegaciones_qr OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 17492)
-- Name: departamentos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departamentos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departamentos_id_seq OWNER TO postgres;

--
-- TOC entry 6219 (class 0 OID 0)
-- Dependencies: 226
-- Name: departamentos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departamentos_id_seq OWNED BY public.departamentos.id;


--
-- TOC entry 233 (class 1259 OID 17544)
-- Name: idiomas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.idiomas (
    id integer NOT NULL,
    codigo character(10) NOT NULL,
    nombre character varying(80) NOT NULL
);


ALTER TABLE public.idiomas OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 17543)
-- Name: idiomas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.idiomas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.idiomas_id_seq OWNER TO postgres;

--
-- TOC entry 6220 (class 0 OID 0)
-- Dependencies: 232
-- Name: idiomas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.idiomas_id_seq OWNED BY public.idiomas.id;


--
-- TOC entry 254 (class 1259 OID 18010)
-- Name: infantes_centros; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.infantes_centros (
    id integer NOT NULL,
    infante_id uuid NOT NULL,
    centro_salud_id integer NOT NULL,
    estado character varying(20) DEFAULT 'pendiente'::character varying NOT NULL,
    solicitado_por uuid,
    solicitado_en timestamp with time zone DEFAULT now(),
    respondido_por uuid,
    respondido_en timestamp with time zone,
    nota_respuesta text,
    CONSTRAINT infantes_centros_estado_check CHECK (((estado)::text = ANY ((ARRAY['pendiente'::character varying, 'aceptada'::character varying, 'rechazada'::character varying, 'revocada'::character varying])::text[])))
);


ALTER TABLE public.infantes_centros OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 18009)
-- Name: infantes_centros_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.infantes_centros_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.infantes_centros_id_seq OWNER TO postgres;

--
-- TOC entry 6221 (class 0 OID 0)
-- Dependencies: 253
-- Name: infantes_centros_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.infantes_centros_id_seq OWNED BY public.infantes_centros.id;


--
-- TOC entry 239 (class 1259 OID 17654)
-- Name: intentos_login; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.intentos_login (
    id bigint NOT NULL,
    numero_identidad character varying(20) NOT NULL,
    ip_address inet,
    exitoso boolean DEFAULT false NOT NULL
);


ALTER TABLE public.intentos_login OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 17653)
-- Name: intentos_login_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.intentos_login_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.intentos_login_id_seq OWNER TO postgres;

--
-- TOC entry 6222 (class 0 OID 0)
-- Dependencies: 238
-- Name: intentos_login_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.intentos_login_id_seq OWNED BY public.intentos_login.id;


--
-- TOC entry 228 (class 1259 OID 17503)
-- Name: municipios_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.municipios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.municipios_id_seq OWNER TO postgres;

--
-- TOC entry 6223 (class 0 OID 0)
-- Dependencies: 228
-- Name: municipios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.municipios_id_seq OWNED BY public.municipios.id;


--
-- TOC entry 248 (class 1259 OID 17842)
-- Name: notificaciones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notificaciones (
    id bigint NOT NULL,
    usuario_id uuid NOT NULL,
    infante_id uuid,
    vacuna_id integer,
    canal public.canal_notificacion NOT NULL,
    mensaje text NOT NULL,
    estado public.estado_notificacion DEFAULT 'pendiente'::public.estado_notificacion NOT NULL,
    programada_para timestamp with time zone NOT NULL,
    enviada_en timestamp with time zone,
    tipo character varying(50) DEFAULT 'vacuna_proxima'::character varying,
    infante_centro_id integer,
    CONSTRAINT notificaciones_tipo_check CHECK (((tipo)::text = ANY ((ARRAY['vacuna_proxima'::character varying, 'solicitud_vinculacion'::character varying, 'vinculacion_aceptada'::character varying, 'vinculacion_rechazada'::character varying])::text[])))
);


ALTER TABLE public.notificaciones OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 17841)
-- Name: notificaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notificaciones_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notificaciones_id_seq OWNER TO postgres;

--
-- TOC entry 6224 (class 0 OID 0)
-- Dependencies: 247
-- Name: notificaciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notificaciones_id_seq OWNED BY public.notificaciones.id;


--
-- TOC entry 237 (class 1259 OID 17630)
-- Name: otp_sms; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.otp_sms (
    id bigint NOT NULL,
    usuario_id uuid NOT NULL,
    codigo_hash character varying(255) NOT NULL,
    expira_en timestamp with time zone NOT NULL,
    usado boolean DEFAULT false NOT NULL,
    intentos smallint DEFAULT 0 NOT NULL,
    max_intentos smallint DEFAULT 5 NOT NULL
);


ALTER TABLE public.otp_sms OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 17629)
-- Name: otp_sms_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.otp_sms_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.otp_sms_id_seq OWNER TO postgres;

--
-- TOC entry 6225 (class 0 OID 0)
-- Dependencies: 236
-- Name: otp_sms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.otp_sms_id_seq OWNED BY public.otp_sms.id;


--
-- TOC entry 235 (class 1259 OID 17606)
-- Name: personal_salud; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.personal_salud (
    usuario_id uuid NOT NULL,
    codigo_empleado character varying(50) NOT NULL,
    municipio_id integer,
    activo boolean DEFAULT true NOT NULL,
    centro_salud_id integer
);


ALTER TABLE public.personal_salud OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 17881)
-- Name: registros_offline; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registros_offline (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    personal_salud_id uuid NOT NULL,
    payload jsonb NOT NULL,
    estado_sync public.estado_sincronizacion DEFAULT 'pendiente'::public.estado_sincronizacion NOT NULL,
    intentos_sync smallint DEFAULT 0 NOT NULL,
    error_detalle text,
    sincronizado_en timestamp with time zone
);


ALTER TABLE public.registros_offline OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 17668)
-- Name: sesiones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sesiones (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    usuario_id uuid NOT NULL,
    token_hash character varying(255) NOT NULL,
    ip_address inet,
    user_agent text,
    expira_en timestamp with time zone NOT NULL
);


ALTER TABLE public.sesiones OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 17717)
-- Name: tutores_infante; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tutores_infante (
    id bigint NOT NULL,
    usuario_id uuid NOT NULL,
    infante_id uuid NOT NULL
);


ALTER TABLE public.tutores_infante OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 17716)
-- Name: tutores_infante_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tutores_infante_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tutores_infante_id_seq OWNER TO postgres;

--
-- TOC entry 6226 (class 0 OID 0)
-- Dependencies: 242
-- Name: tutores_infante_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tutores_infante_id_seq OWNED BY public.tutores_infante.id;


--
-- TOC entry 234 (class 1259 OID 17567)
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    numero_identidad character varying(20) NOT NULL,
    nombres character varying(100) NOT NULL,
    apellidos character varying(100) NOT NULL,
    sexo character(1) NOT NULL,
    fecha_nacimiento date NOT NULL,
    telefono character varying(20) NOT NULL,
    direccion text,
    municipio_id integer,
    rol public.rol_usuario DEFAULT 'padre_encargado'::public.rol_usuario NOT NULL,
    idioma_id integer,
    contrasena_hash character varying(255) NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    actualizado_en timestamp with time zone DEFAULT now(),
    CONSTRAINT usuarios_sexo_check CHECK ((sexo = ANY (ARRAY['M'::bpchar, 'F'::bpchar, 'O'::bpchar])))
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 18051)
-- Name: usuarios_centros; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios_centros (
    id integer NOT NULL,
    usuario_id uuid NOT NULL,
    centro_salud_id integer NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    vinculado_en timestamp with time zone DEFAULT now()
);


ALTER TABLE public.usuarios_centros OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 18050)
-- Name: usuarios_centros_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_centros_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_centros_id_seq OWNER TO postgres;

--
-- TOC entry 6227 (class 0 OID 0)
-- Dependencies: 255
-- Name: usuarios_centros_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_centros_id_seq OWNED BY public.usuarios_centros.id;


--
-- TOC entry 230 (class 1259 OID 17522)
-- Name: vacunas_catalogo_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vacunas_catalogo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vacunas_catalogo_id_seq OWNER TO postgres;

--
-- TOC entry 6228 (class 0 OID 0)
-- Dependencies: 230
-- Name: vacunas_catalogo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vacunas_catalogo_id_seq OWNED BY public.vacunas_catalogo.id;


--
-- TOC entry 5904 (class 2604 OID 17785)
-- Name: carnet_vacunacion id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion ALTER COLUMN id SET DEFAULT nextval('public.carnet_vacunacion_id_seq'::regclass);


--
-- TOC entry 5914 (class 2604 OID 17983)
-- Name: centros_salud id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.centros_salud ALTER COLUMN id SET DEFAULT nextval('public.centros_salud_id_seq'::regclass);


--
-- TOC entry 5879 (class 2604 OID 17496)
-- Name: departamentos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departamentos ALTER COLUMN id SET DEFAULT nextval('public.departamentos_id_seq'::regclass);


--
-- TOC entry 5885 (class 2604 OID 17547)
-- Name: idiomas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.idiomas ALTER COLUMN id SET DEFAULT nextval('public.idiomas_id_seq'::regclass);


--
-- TOC entry 5917 (class 2604 OID 18013)
-- Name: infantes_centros id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros ALTER COLUMN id SET DEFAULT nextval('public.infantes_centros_id_seq'::regclass);


--
-- TOC entry 5895 (class 2604 OID 17657)
-- Name: intentos_login id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.intentos_login ALTER COLUMN id SET DEFAULT nextval('public.intentos_login_id_seq'::regclass);


--
-- TOC entry 5880 (class 2604 OID 17507)
-- Name: municipios id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.municipios ALTER COLUMN id SET DEFAULT nextval('public.municipios_id_seq'::regclass);


--
-- TOC entry 5908 (class 2604 OID 17845)
-- Name: notificaciones id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones ALTER COLUMN id SET DEFAULT nextval('public.notificaciones_id_seq'::regclass);


--
-- TOC entry 5891 (class 2604 OID 17633)
-- Name: otp_sms id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.otp_sms ALTER COLUMN id SET DEFAULT nextval('public.otp_sms_id_seq'::regclass);


--
-- TOC entry 5901 (class 2604 OID 17720)
-- Name: tutores_infante id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tutores_infante ALTER COLUMN id SET DEFAULT nextval('public.tutores_infante_id_seq'::regclass);


--
-- TOC entry 5920 (class 2604 OID 18054)
-- Name: usuarios_centros id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios_centros ALTER COLUMN id SET DEFAULT nextval('public.usuarios_centros_id_seq'::regclass);


--
-- TOC entry 5881 (class 2604 OID 17526)
-- Name: vacunas_catalogo id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vacunas_catalogo ALTER COLUMN id SET DEFAULT nextval('public.vacunas_catalogo_id_seq'::regclass);


--
-- TOC entry 5988 (class 2606 OID 17802)
-- Name: carnet_vacunacion carnet_vacunacion_infante_id_vacuna_id_numero_dosis_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_infante_id_vacuna_id_numero_dosis_key UNIQUE (infante_id, vacuna_id, numero_dosis);


--
-- TOC entry 5990 (class 2606 OID 17800)
-- Name: carnet_vacunacion carnet_vacunacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_pkey PRIMARY KEY (id);


--
-- TOC entry 6005 (class 2606 OID 17995)
-- Name: centros_salud centros_salud_codigo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.centros_salud
    ADD CONSTRAINT centros_salud_codigo_key UNIQUE (codigo);


--
-- TOC entry 6007 (class 2606 OID 17993)
-- Name: centros_salud centros_salud_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.centros_salud
    ADD CONSTRAINT centros_salud_pkey PRIMARY KEY (id);


--
-- TOC entry 5984 (class 2606 OID 17756)
-- Name: delegaciones_qr delegaciones_qr_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.delegaciones_qr
    ADD CONSTRAINT delegaciones_qr_pkey PRIMARY KEY (id);


--
-- TOC entry 5986 (class 2606 OID 17758)
-- Name: delegaciones_qr delegaciones_qr_qr_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.delegaciones_qr
    ADD CONSTRAINT delegaciones_qr_qr_token_hash_key UNIQUE (qr_token_hash);


--
-- TOC entry 5931 (class 2606 OID 17502)
-- Name: departamentos departamentos_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departamentos
    ADD CONSTRAINT departamentos_nombre_key UNIQUE (nombre);


--
-- TOC entry 5933 (class 2606 OID 17500)
-- Name: departamentos departamentos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departamentos
    ADD CONSTRAINT departamentos_pkey PRIMARY KEY (id);


--
-- TOC entry 5943 (class 2606 OID 17554)
-- Name: idiomas idiomas_codigo_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.idiomas
    ADD CONSTRAINT idiomas_codigo_key UNIQUE (codigo);


--
-- TOC entry 5945 (class 2606 OID 17556)
-- Name: idiomas idiomas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.idiomas
    ADD CONSTRAINT idiomas_nombre_key UNIQUE (nombre);


--
-- TOC entry 5947 (class 2606 OID 17552)
-- Name: idiomas idiomas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.idiomas
    ADD CONSTRAINT idiomas_pkey PRIMARY KEY (id);


--
-- TOC entry 6014 (class 2606 OID 18026)
-- Name: infantes_centros infantes_centros_infante_id_centro_salud_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_infante_id_centro_salud_id_key UNIQUE (infante_id, centro_salud_id);


--
-- TOC entry 6016 (class 2606 OID 18024)
-- Name: infantes_centros infantes_centros_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_pkey PRIMARY KEY (id);


--
-- TOC entry 5974 (class 2606 OID 17710)
-- Name: infantes infantes_numero_identidad_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes
    ADD CONSTRAINT infantes_numero_identidad_key UNIQUE (numero_identidad);


--
-- TOC entry 5976 (class 2606 OID 17708)
-- Name: infantes infantes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes
    ADD CONSTRAINT infantes_pkey PRIMARY KEY (id);


--
-- TOC entry 5966 (class 2606 OID 17667)
-- Name: intentos_login intentos_login_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.intentos_login
    ADD CONSTRAINT intentos_login_pkey PRIMARY KEY (id);


--
-- TOC entry 5935 (class 2606 OID 17516)
-- Name: municipios municipios_nombre_departamento_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.municipios
    ADD CONSTRAINT municipios_nombre_departamento_id_key UNIQUE (nombre, departamento_id);


--
-- TOC entry 5937 (class 2606 OID 17514)
-- Name: municipios municipios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.municipios
    ADD CONSTRAINT municipios_pkey PRIMARY KEY (id);


--
-- TOC entry 5999 (class 2606 OID 17858)
-- Name: notificaciones notificaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_pkey PRIMARY KEY (id);


--
-- TOC entry 5964 (class 2606 OID 17647)
-- Name: otp_sms otp_sms_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.otp_sms
    ADD CONSTRAINT otp_sms_pkey PRIMARY KEY (id);


--
-- TOC entry 5958 (class 2606 OID 17618)
-- Name: personal_salud personal_salud_codigo_empleado_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_salud
    ADD CONSTRAINT personal_salud_codigo_empleado_key UNIQUE (codigo_empleado);


--
-- TOC entry 5960 (class 2606 OID 17616)
-- Name: personal_salud personal_salud_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_salud
    ADD CONSTRAINT personal_salud_pkey PRIMARY KEY (usuario_id);


--
-- TOC entry 6002 (class 2606 OID 17897)
-- Name: registros_offline registros_offline_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_offline
    ADD CONSTRAINT registros_offline_pkey PRIMARY KEY (id);


--
-- TOC entry 5968 (class 2606 OID 17681)
-- Name: sesiones sesiones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones
    ADD CONSTRAINT sesiones_pkey PRIMARY KEY (id);


--
-- TOC entry 5970 (class 2606 OID 17683)
-- Name: sesiones sesiones_token_hash_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones
    ADD CONSTRAINT sesiones_token_hash_key UNIQUE (token_hash);


--
-- TOC entry 5980 (class 2606 OID 17729)
-- Name: tutores_infante tutores_infante_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tutores_infante
    ADD CONSTRAINT tutores_infante_pkey PRIMARY KEY (id);


--
-- TOC entry 5982 (class 2606 OID 17731)
-- Name: tutores_infante tutores_infante_usuario_id_infante_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tutores_infante
    ADD CONSTRAINT tutores_infante_usuario_id_infante_id_key UNIQUE (usuario_id, infante_id);


--
-- TOC entry 6020 (class 2606 OID 18062)
-- Name: usuarios_centros usuarios_centros_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios_centros
    ADD CONSTRAINT usuarios_centros_pkey PRIMARY KEY (id);


--
-- TOC entry 6022 (class 2606 OID 18064)
-- Name: usuarios_centros usuarios_centros_usuario_id_centro_salud_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios_centros
    ADD CONSTRAINT usuarios_centros_usuario_id_centro_salud_id_key UNIQUE (usuario_id, centro_salud_id);


--
-- TOC entry 5952 (class 2606 OID 17595)
-- Name: usuarios usuarios_numero_identidad_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_numero_identidad_key UNIQUE (numero_identidad);


--
-- TOC entry 5954 (class 2606 OID 17593)
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- TOC entry 5939 (class 2606 OID 17542)
-- Name: vacunas_catalogo vacunas_catalogo_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vacunas_catalogo
    ADD CONSTRAINT vacunas_catalogo_nombre_key UNIQUE (nombre);


--
-- TOC entry 5941 (class 2606 OID 17540)
-- Name: vacunas_catalogo vacunas_catalogo_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vacunas_catalogo
    ADD CONSTRAINT vacunas_catalogo_pkey PRIMARY KEY (id);


--
-- TOC entry 6003 (class 1259 OID 17915)
-- Name: cobertura_vacunacion_municipio_municipio_id_vacuna_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX cobertura_vacunacion_municipio_municipio_id_vacuna_id_idx ON public.cobertura_vacunacion_municipio USING btree (municipio_id, vacuna_id);


--
-- TOC entry 5991 (class 1259 OID 17956)
-- Name: idx_carnet_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carnet_estado ON public.carnet_vacunacion USING btree (estado);


--
-- TOC entry 5992 (class 1259 OID 17957)
-- Name: idx_carnet_fecha_programada; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carnet_fecha_programada ON public.carnet_vacunacion USING btree (fecha_programada);


--
-- TOC entry 5993 (class 1259 OID 17955)
-- Name: idx_carnet_infante; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carnet_infante ON public.carnet_vacunacion USING btree (infante_id);


--
-- TOC entry 5994 (class 1259 OID 17958)
-- Name: idx_carnet_registrado_por; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carnet_registrado_por ON public.carnet_vacunacion USING btree (registrado_por);


--
-- TOC entry 6008 (class 1259 OID 18002)
-- Name: idx_centros_codigo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_centros_codigo ON public.centros_salud USING btree (codigo);


--
-- TOC entry 6009 (class 1259 OID 18001)
-- Name: idx_centros_municipio; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_centros_municipio ON public.centros_salud USING btree (municipio_id);


--
-- TOC entry 6010 (class 1259 OID 18048)
-- Name: idx_infantes_centros_centro; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_infantes_centros_centro ON public.infantes_centros USING btree (centro_salud_id);


--
-- TOC entry 6011 (class 1259 OID 18049)
-- Name: idx_infantes_centros_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_infantes_centros_estado ON public.infantes_centros USING btree (estado);


--
-- TOC entry 6012 (class 1259 OID 18047)
-- Name: idx_infantes_centros_infante; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_infantes_centros_infante ON public.infantes_centros USING btree (infante_id);


--
-- TOC entry 5971 (class 1259 OID 17952)
-- Name: idx_infantes_municipio; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_infantes_municipio ON public.infantes USING btree (municipio_id);


--
-- TOC entry 5972 (class 1259 OID 17951)
-- Name: idx_infantes_numero_identidad; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_infantes_numero_identidad ON public.infantes USING btree (numero_identidad);


--
-- TOC entry 5995 (class 1259 OID 17963)
-- Name: idx_notif_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notif_estado ON public.notificaciones USING btree (estado);


--
-- TOC entry 5996 (class 1259 OID 17962)
-- Name: idx_notif_programada; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notif_programada ON public.notificaciones USING btree (programada_para);


--
-- TOC entry 5997 (class 1259 OID 17961)
-- Name: idx_notif_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notif_usuario ON public.notificaciones USING btree (usuario_id);


--
-- TOC entry 6000 (class 1259 OID 17967)
-- Name: idx_offline_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_offline_estado ON public.registros_offline USING btree (estado_sync);


--
-- TOC entry 5961 (class 1259 OID 17960)
-- Name: idx_otp_expira; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_expira ON public.otp_sms USING btree (expira_en);


--
-- TOC entry 5962 (class 1259 OID 17959)
-- Name: idx_otp_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_otp_usuario ON public.otp_sms USING btree (usuario_id);


--
-- TOC entry 5955 (class 1259 OID 18008)
-- Name: idx_personal_centro; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_personal_centro ON public.personal_salud USING btree (centro_salud_id);


--
-- TOC entry 5956 (class 1259 OID 17950)
-- Name: idx_personal_salud_codigo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_personal_salud_codigo ON public.personal_salud USING btree (codigo_empleado);


--
-- TOC entry 5977 (class 1259 OID 17954)
-- Name: idx_tutores_infante; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tutores_infante ON public.tutores_infante USING btree (infante_id);


--
-- TOC entry 5978 (class 1259 OID 17953)
-- Name: idx_tutores_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tutores_usuario ON public.tutores_infante USING btree (usuario_id);


--
-- TOC entry 6017 (class 1259 OID 18076)
-- Name: idx_usr_centros_centro; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usr_centros_centro ON public.usuarios_centros USING btree (centro_salud_id);


--
-- TOC entry 6018 (class 1259 OID 18075)
-- Name: idx_usr_centros_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usr_centros_usuario ON public.usuarios_centros USING btree (usuario_id);


--
-- TOC entry 5948 (class 1259 OID 17949)
-- Name: idx_usuarios_municipio; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuarios_municipio ON public.usuarios USING btree (municipio_id);


--
-- TOC entry 5949 (class 1259 OID 17947)
-- Name: idx_usuarios_numero_identidad; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuarios_numero_identidad ON public.usuarios USING btree (numero_identidad);


--
-- TOC entry 5950 (class 1259 OID 17948)
-- Name: idx_usuarios_rol; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuarios_rol ON public.usuarios USING btree (rol);


--
-- TOC entry 6056 (class 2620 OID 17971)
-- Name: carnet_vacunacion trg_carnet_actualizado; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_carnet_actualizado BEFORE UPDATE ON public.carnet_vacunacion FOR EACH ROW EXECUTE FUNCTION public.set_actualizado_en();


--
-- TOC entry 6055 (class 2620 OID 17970)
-- Name: infantes trg_infantes_actualizado; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_infantes_actualizado BEFORE UPDATE ON public.infantes FOR EACH ROW EXECUTE FUNCTION public.set_actualizado_en();


--
-- TOC entry 6054 (class 2620 OID 17969)
-- Name: usuarios trg_usuarios_actualizado; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_usuarios_actualizado BEFORE UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION public.set_actualizado_en();


--
-- TOC entry 6036 (class 2606 OID 18084)
-- Name: carnet_vacunacion carnet_vacunacion_centro_aplicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_centro_aplicacion_id_fkey FOREIGN KEY (centro_aplicacion_id) REFERENCES public.centros_salud(id);


--
-- TOC entry 6037 (class 2606 OID 17803)
-- Name: carnet_vacunacion carnet_vacunacion_infante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_infante_id_fkey FOREIGN KEY (infante_id) REFERENCES public.infantes(id) ON DELETE CASCADE;


--
-- TOC entry 6038 (class 2606 OID 17823)
-- Name: carnet_vacunacion carnet_vacunacion_municipio_aplicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_municipio_aplicacion_id_fkey FOREIGN KEY (municipio_aplicacion_id) REFERENCES public.municipios(id);


--
-- TOC entry 6039 (class 2606 OID 17813)
-- Name: carnet_vacunacion carnet_vacunacion_registrado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_registrado_por_fkey FOREIGN KEY (registrado_por) REFERENCES public.usuarios(id);


--
-- TOC entry 6040 (class 2606 OID 17808)
-- Name: carnet_vacunacion carnet_vacunacion_vacuna_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_vacuna_id_fkey FOREIGN KEY (vacuna_id) REFERENCES public.vacunas_catalogo(id);


--
-- TOC entry 6041 (class 2606 OID 17818)
-- Name: carnet_vacunacion carnet_vacunacion_validado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carnet_vacunacion
    ADD CONSTRAINT carnet_vacunacion_validado_por_fkey FOREIGN KEY (validado_por) REFERENCES public.usuarios(id);


--
-- TOC entry 6047 (class 2606 OID 17996)
-- Name: centros_salud centros_salud_municipio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.centros_salud
    ADD CONSTRAINT centros_salud_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id);


--
-- TOC entry 6034 (class 2606 OID 17764)
-- Name: delegaciones_qr delegaciones_qr_infante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.delegaciones_qr
    ADD CONSTRAINT delegaciones_qr_infante_id_fkey FOREIGN KEY (infante_id) REFERENCES public.infantes(id);


--
-- TOC entry 6035 (class 2606 OID 17759)
-- Name: delegaciones_qr delegaciones_qr_tutor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.delegaciones_qr
    ADD CONSTRAINT delegaciones_qr_tutor_id_fkey FOREIGN KEY (tutor_id) REFERENCES public.usuarios(id);


--
-- TOC entry 6048 (class 2606 OID 18032)
-- Name: infantes_centros infantes_centros_centro_salud_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_centro_salud_id_fkey FOREIGN KEY (centro_salud_id) REFERENCES public.centros_salud(id) ON DELETE CASCADE;


--
-- TOC entry 6049 (class 2606 OID 18027)
-- Name: infantes_centros infantes_centros_infante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_infante_id_fkey FOREIGN KEY (infante_id) REFERENCES public.infantes(id) ON DELETE CASCADE;


--
-- TOC entry 6050 (class 2606 OID 18042)
-- Name: infantes_centros infantes_centros_respondido_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_respondido_por_fkey FOREIGN KEY (respondido_por) REFERENCES public.usuarios(id);


--
-- TOC entry 6051 (class 2606 OID 18037)
-- Name: infantes_centros infantes_centros_solicitado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes_centros
    ADD CONSTRAINT infantes_centros_solicitado_por_fkey FOREIGN KEY (solicitado_por) REFERENCES public.usuarios(id);


--
-- TOC entry 6031 (class 2606 OID 17711)
-- Name: infantes infantes_municipio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.infantes
    ADD CONSTRAINT infantes_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id);


--
-- TOC entry 6023 (class 2606 OID 17517)
-- Name: municipios municipios_departamento_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.municipios
    ADD CONSTRAINT municipios_departamento_id_fkey FOREIGN KEY (departamento_id) REFERENCES public.departamentos(id);


--
-- TOC entry 6042 (class 2606 OID 18079)
-- Name: notificaciones notificaciones_infante_centro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_infante_centro_id_fkey FOREIGN KEY (infante_centro_id) REFERENCES public.infantes_centros(id);


--
-- TOC entry 6043 (class 2606 OID 17864)
-- Name: notificaciones notificaciones_infante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_infante_id_fkey FOREIGN KEY (infante_id) REFERENCES public.infantes(id);


--
-- TOC entry 6044 (class 2606 OID 17859)
-- Name: notificaciones notificaciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6045 (class 2606 OID 17869)
-- Name: notificaciones notificaciones_vacuna_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_vacuna_id_fkey FOREIGN KEY (vacuna_id) REFERENCES public.vacunas_catalogo(id);


--
-- TOC entry 6029 (class 2606 OID 17648)
-- Name: otp_sms otp_sms_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.otp_sms
    ADD CONSTRAINT otp_sms_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6026 (class 2606 OID 18003)
-- Name: personal_salud personal_salud_centro_salud_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_salud
    ADD CONSTRAINT personal_salud_centro_salud_id_fkey FOREIGN KEY (centro_salud_id) REFERENCES public.centros_salud(id);


--
-- TOC entry 6027 (class 2606 OID 17624)
-- Name: personal_salud personal_salud_municipio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_salud
    ADD CONSTRAINT personal_salud_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id);


--
-- TOC entry 6028 (class 2606 OID 17619)
-- Name: personal_salud personal_salud_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_salud
    ADD CONSTRAINT personal_salud_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6046 (class 2606 OID 17898)
-- Name: registros_offline registros_offline_personal_salud_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_offline
    ADD CONSTRAINT registros_offline_personal_salud_id_fkey FOREIGN KEY (personal_salud_id) REFERENCES public.usuarios(id);


--
-- TOC entry 6030 (class 2606 OID 17684)
-- Name: sesiones sesiones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones
    ADD CONSTRAINT sesiones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6032 (class 2606 OID 17737)
-- Name: tutores_infante tutores_infante_infante_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tutores_infante
    ADD CONSTRAINT tutores_infante_infante_id_fkey FOREIGN KEY (infante_id) REFERENCES public.infantes(id) ON DELETE CASCADE;


--
-- TOC entry 6033 (class 2606 OID 17732)
-- Name: tutores_infante tutores_infante_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tutores_infante
    ADD CONSTRAINT tutores_infante_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6052 (class 2606 OID 18070)
-- Name: usuarios_centros usuarios_centros_centro_salud_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios_centros
    ADD CONSTRAINT usuarios_centros_centro_salud_id_fkey FOREIGN KEY (centro_salud_id) REFERENCES public.centros_salud(id) ON DELETE CASCADE;


--
-- TOC entry 6053 (class 2606 OID 18065)
-- Name: usuarios_centros usuarios_centros_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios_centros
    ADD CONSTRAINT usuarios_centros_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE;


--
-- TOC entry 6024 (class 2606 OID 17601)
-- Name: usuarios usuarios_idioma_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_idioma_id_fkey FOREIGN KEY (idioma_id) REFERENCES public.idiomas(id);


--
-- TOC entry 6025 (class 2606 OID 17596)
-- Name: usuarios usuarios_municipio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_municipio_id_fkey FOREIGN KEY (municipio_id) REFERENCES public.municipios(id);


-- Completed on 2026-07-31 18:33:16

--
-- PostgreSQL database dump complete
--


-- Migración: recuperación de contraseña con código de 6 dígitos
-- (mismo patrón que public.otp_sms, usado para el registro de padres)
--
-- Cómo aplicarla:
--   psql -U postgres -d sis_hospitalario -f migration_password_reset.sql
-- (ejecutar DESPUÉS de EsquemaBD.sql, ya que referencia public.usuarios)

CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
    id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    usuario_id uuid NOT NULL,
    codigo_hash character varying(255) NOT NULL,
    expira_en timestamp with time zone NOT NULL,
    usado boolean DEFAULT false NOT NULL,
    intentos smallint DEFAULT 0 NOT NULL,
    max_intentos smallint DEFAULT 5 NOT NULL,
    creado_en timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT password_reset_tokens_usuario_id_fkey
        FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_password_reset_usuario
    ON public.password_reset_tokens USING btree (usuario_id);

CREATE INDEX IF NOT EXISTS idx_password_reset_expira
    ON public.password_reset_tokens USING btree (expira_en);

ALTER TABLE public.password_reset_tokens OWNER TO postgres;

\unrestrict 8Cc7q4e3Vanqp60yNODA8DPTKvL9TnYAlXwCLV8TicdOXAtOdaozPN0vef7WGIi

