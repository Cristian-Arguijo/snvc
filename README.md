# SNCV — Sistema Nacional de Control de Vacunas

> Plataforma SaaS multi-tenant para la gestión y seguimiento del esquema
> de vacunación infantil en Honduras. Permite a centros de salud registrar
> y validar vacunas aplicadas, y a padres o encargados consultar el
> historial de vacunación de sus hijos desde el navegador.

![Estado](https://img.shields.io/badge/estado-Fase%20A-yellow)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js)
![pnpm](https://img.shields.io/badge/pnpm-%3E%3D9-F69220?logo=pnpm)
![PostgreSQL](https://img.shields.io/badge/postgresql-15%2B-336791?logo=postgresql)
![Licencia](https://img.shields.io/badge/licencia-Privada-lightgrey)

## Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Estructura del monorepo](#estructura-del-monorepo)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Base de datos](#base-de-datos)
- [Correr el proyecto](#correr-el-proyecto)
- [Comandos disponibles](#comandos-disponibles)
- [Roles del sistema](#roles-del-sistema)
- [Endpoints](#endpoints)
- [Flujo de autenticación](#flujo-de-autenticación)
- [Estructura del frontend](#estructura-del-frontend)
- [Diseño](#diseño)
- [Estado del proyecto](#estado-del-proyecto)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Contribuir](#contribuir)
- [Troubleshooting](#troubleshooting)
- [Licencia](#licencia)

## Stack tecnológico

### Frontend (`apps/web`)

| Tecnología | Uso |
|------------|-----|
| React 18 | UI |
| Vite 5 | Build / dev server |
| TypeScript | Tipado estricto |
| React Router v6 | Ruteo con guards por rol |
| TanStack Query v5 | Fetch + cache + sincronización |
| React Hook Form + Zod | Formularios y validación |
| Axios | Cliente HTTP (con refresh automático de JWT) |
| Tailwind CSS | Estilos con design system propio |

### Backend (`apps/api`)

| Tecnología | Uso |
|------------|-----|
| Node.js 20+ | Runtime |
| Express 5 | HTTP server |
| TypeScript | Tipado estricto |
| PostgreSQL 15+ | Base de datos |
| node-postgres (pg) | Driver de BD |
| JWT | Access token (memoria) + refresh token (cookie httpOnly) |
| bcryptjs | Hashing de contraseñas y OTP |
| helmet + cors + cookie-parser | Seguridad HTTP |

### Shared (`packages/shared`)

| Componente | Descripción |
|------------|-------------|
| Tipos | Modelos TypeScript alineados con el esquema de BD |
| Schemas Zod | Validación reutilizable en frontend y backend |
| Constantes | Roles, estados de vacuna, tipos de vacuna |
| Utils | Formateo de fechas, edad, nombre completo, identidad |

## Estructura del monorepo

```
sncv/
├── apps/
│   ├── web/          # Frontend (React 18 + Vite)
│   └── api/          # Backend (Node.js + Express)
├── packages/
│   └── shared/       # Tipos, schemas, constantes, utils
├── EsquemaBD.sql            # Dump completo de la BD
├── insert_datos_prueba.sql  # Datos de prueba
└── pnpm-workspace.yaml
```

## Requisitos

- **Node.js 20+** ([descargar](https://nodejs.org))
- **pnpm 9+** (`npm install -g pnpm`)
- **PostgreSQL 15+** ([descargar](https://www.postgresql.org/download/))

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/TU_USUARIO/sncv.git
cd sncv

# 2. Instalar dependencias del monorepo
pnpm install

# 3. Compilar el paquete shared (necesario para que el frontend vea los tipos)
pnpm --filter @sncv/shared build
```

## Configuración

### Backend

Copiar el archivo de ejemplo y completar las variables:

```bash
cp apps/api/.env.example apps/api/.env
```

Editar `apps/api/.env`:

```env
PORT=3001

DB_HOST=localhost
DB_PORT=5432
DB_NAME=Sistema_Hospitalario
DB_USER=postgres
DB_PASSWORD=tu_contraseña

# Generar con: openssl rand -base64 32
JWT_SECRET=string_aleatorio_minimo_32_caracteres

JWT_EXPIRES_IN=1h
NODE_ENV=development
```

### Frontend

El archivo `apps/web/.env.development` ya viene listo para desarrollo local:

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

## Base de datos

El esquema completo está en `EsquemaBD.sql` y los datos de prueba en `insert_datos_prueba.sql`.

```bash
# 1. Crear la base de datos
psql -U postgres -c "CREATE DATABASE Sistema_Hospitalario;"

# 2. Aplicar el esquema
psql -U postgres -d Sistema_Hospitalario -f EsquemaBD.sql

# 3. (Opcional) Cargar datos de prueba
psql -U postgres -d Sistema_Hospitalario -f insert_datos_prueba.sql
```

> **Nota:** Si ya tenés la BD con datos, asegurate de que el dump refleje el estado actual (incluye las migraciones manuales como la columna `actualizado_en` en `usuarios`, `infantes` y `carnet_vacunacion`).

## Correr el proyecto

Necesitás dos terminales:

```bash
# Terminal 1 — Backend (http://localhost:3001)
pnpm api

# Terminal 2 — Frontend (http://localhost:5173)
pnpm dev
```

Verificar que todo funciona:

```bash
curl http://localhost:3001/api/health
# → {"status":"ok","timestamp":"..."}
```

## Comandos disponibles

Desde la raíz del monorepo:

| Comando | Descripción |
|---------|-------------|
| `pnpm dev` | Inicia el frontend (Vite) |
| `pnpm api` | Inicia el backend (nodemon + tsx) |
| `pnpm typecheck` | Verifica tipos en todos los workspaces |
| `pnpm lint` | Ejecuta ESLint en todos los workspaces |
| `pnpm build` | Build de producción del frontend y backend |
| `pnpm --filter @sncv/shared build` | Compila el paquete shared |

## Roles del sistema

| Rol | Acceso | Descripción |
|-----|--------|-------------|
| `padre_encargado` | Web (mobile-first) | Consulta el historial y esquema de vacunación de sus hijos |
| `personal_salud` | Web (desktop) | Registra vacunas aplicadas desde la app móvil |
| `personal_validacion` | Web (desktop) | Confirma o rechaza vacunas pendientes desde la bandeja |
| `administrador` | Web (desktop) | Gestiona usuarios, centros y roles |

> **Nota:** El único rol que se puede auto-registrar es `padre_encargado`. Los roles `personal_salud`, `personal_validacion` y `administrador` los crea un administrador desde el panel de gestión.

## Endpoints

### Auth

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/login` | Login por número de identidad o código de empleado | No |
| `POST` | `/auth/register` | Registro de padre (devuelve OTP) | No |
| `POST` | `/api/auth/verify-otp` | Verificación del código OTP | No |
| `POST` | `/api/auth/refresh` | Renovar access token via cookie httpOnly | Cookie |
| `GET` | `/api/auth/me` | Datos del usuario autenticado | Bearer |

### Centros

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/centros` | Listado público de centros activos (para login) | No |
| `GET` | `/api/me/centros` | Centros vinculados al usuario autenticado | Bearer |

### Padre

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/padres/me/hijos` | Hijos del padre con estado de esquema | Bearer (padre) |

### Vacunas *(en desarrollo)*

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/vacunas` | Lista paginada con filtros | Bearer (personal) |
| `GET` | `/api/vacunas/historial` | Historial de aplicadas y rechazadas | Bearer (personal) |
| `GET` | `/api/vacunas/:id` | Detalle completo con JOINs | Bearer (personal) |
| `POST` | `/api/vacunas/:id/verificar` | Confirmar vacuna pendiente | Bearer (personal_validacion) |
| `POST` | `/api/vacunas/:id/rechazar` | Rechazar vacuna con motivo | Bearer (personal_validacion) |

## Flujo de autenticación

### Login

```
1. Usuario ingresa credenciales (DNI + password o código de empleado)
2. Backend valida contra BD
3. Devuelve access token (1h) + refresh token en cookie httpOnly (7d)
4. Frontend guarda access token en memoria (nunca localStorage)
5. Axios interceptor renueva el token automáticamente al expirar
```

### Registro de padre

```
1. Usuario completa formulario de registro (3 pasos)
2. Backend crea usuario inactivo + genera OTP de 6 dígitos
3. OTP se loguea en consola del backend (en producción se envía por SMS)
4. verify-otp activa el usuario y devuelve sesión
```

## Estructura del frontend

```
apps/web/src/
├── api/              # Funciones de fetch por entidad
├── components/
│   ├── auth/         # Formularios de login por método
│   ├── layout/       # AppShell, Sidebar, Topbar, MobileShell, BottomNav
│   ├── ui/           # Button, Input, Card, Dialog, Toast, Table, Badge
│   └── feedback/     # ErrorBoundary
├── hooks/            # useAuth, useTenant, useVacunas, usePadre, useIsMobile
├── pages/
│   ├── auth/         # Login, Register, VerifyOtp
│   ├── padre/        # Hijos, HijoDetail, Agenda, QR, Perfil
│   ├── personal/     # Dashboard, VacunasPendientes, VacunaDetail, Historial
│   └── errors/       # NotFound, Unauthorized
├── router/           # Rutas + guards por rol
├── store/            # AuthContext, TenantContext, QueryClient
└── styles/           # globals.css
```

## Diseño

El proyecto sigue un eje de diseño tipo "expediente clínico": líneas finas, badges tipográficas, radio 4-6px, paleta sobria con acentos en naranja y teal.

- **Tipografía:** Sora (display), Inter (body), JetBrains Mono (técnico)
- **Paleta:** Primary `#F97316` (naranja), Secondary (teal), Neutrales (3 grises)
- **Breakpoint base:** mínimo 1280px en desktop
- **Figma:** [SNCV en Figma](https://www.figma.com/design/k6kBjNMgNjz12Ph59ecM80/SNCV)

## Estado del proyecto

| Área | Estado | Detalle |
|------|--------|---------|
| Autenticación (login + refresh) | ✅ Completa | JWT + cookie httpOnly |
| Registro de padres con OTP | ✅ Completa | OTP loggeado en consola en dev |
| Endpoint público de centros | ✅ Completa | GET /api/centros |
| Centros del usuario | ✅ Completa | GET /api/me/centros |
| Hijos del padre | ✅ Completa | GET /api/padres/me/hijos |
| Endpoints de vacunas | 🔄 En desarrollo | CRUD + verificar/rechazar |
| Bandeja de validación (frontend) | 🔄 En desarrollo | /vacunas (Fase A) |
| Registro de vacunas (personal) | 📋 Pendiente | /pacientes/:id/vacunas |
| Flujo de consentimiento padre-centro | 📋 Pendiente | infantes_centros |
| Notificaciones | 📋 Pendiente | SMS + push |
| Generación de PDF del carnet | 📋 Pendiente | /api/vacunas/:id/pdf |
| Deploy a producción | 📋 Pendiente | Railway / Render / VPS |

## Decisiones de diseño

- **Multi-tenancy** — Cada centro de salud es un tenant. Los datos de vacunas van scoped al centro donde se aplicaron. Un usuario puede estar vinculado a múltiples centros pero opera dentro de uno activo a la vez.
- **Identidad global** — Los usuarios (padres e infantes) existen una sola vez en la plataforma, identificados por `numero_identidad`. La vinculación a centros es la capa tenant.
- **Consentimiento de vinculación** — Un centro no puede registrar vacunas a un infante sin que el padre haya aceptado la solicitud. El flujo pasa por `infantes_centros` con estado `pendiente → aceptada`.
- **Sin app nativa** — Todo es web responsive. El padre accede desde el navegador del celular, el personal desde desktop o móvil. No hay React Native ni PWA en esta versión.
- **Seguridad** — Access token en memoria (nunca localStorage). Refresh token en cookie httpOnly. Contraseñas y OTP con bcrypt. CORS con credentials habilitadas.
- **Registro de DNI formateado** — El input de identidad aplica formato `NNNN-NNNN-NNNNN` automáticamente, con guiones insertados al escribir y filtrado de caracteres no numéricos.

## Contribuir

1. Crear una rama para tu issue:

```bash
git checkout -b feature/BE-XX-descripcion-corta
```

2. Hacer commits siguiendo [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: agregar endpoint GET /api/padres/me/hijos"
git commit -m "fix: corregir validación de identidad en registro"
git commit -m "chore: actualizar dependencias"
```

3. Abrir Pull Request hacia `main` con descripción clara del cambio.

Convenciones:

- `feat:` — nueva funcionalidad
- `fix:` — corrección de bug
- `chore:` — mantenimiento, dependencias
- `refactor:` — refactor sin cambio de comportamiento
- `docs:` — cambios solo en documentación

## Troubleshooting

### El frontend no se conecta al backend

Verificar:

- `VITE_API_BASE_URL` apunta a `http://localhost:3001/api`
- El backend está corriendo (`curl http://localhost:3001/api/health` debe responder `{"status":"ok"}`)
- CORS permite el origen `http://localhost:5173`
- Las cookies de refresh token se están enviando (verificar `withCredentials: true` en el cliente HTTP)

### Error `Cannot find module '@sncv/shared'`

El paquete shared no está compilado:

```bash
pnpm --filter @sncv/shared build
```

### Error de BD al hacer login

Verificar:

- Las variables `DB_*` en `apps/api/.env` son correctas
- La BD existe y tiene el esquema aplicado
- El usuario que intentás loguear existe y `activo = true`
- Si ves `record «new» has no field «actualizado_en»`, falta la migración: `ALTER TABLE <tabla> ADD COLUMN actualizado_en timestamp with time zone DEFAULT NOW();`

### Error 401 en `/api/auth/refresh`

Comportamiento esperado en el boot si no hay sesión previa. El frontend lo maneja redirigiendo a `/login`. Si aparece en otros contextos, verificar que la cookie `sncv_refresh` no esté bloqueada por el navegador.

### Error de CORS (`Access-Control-Allow-Credentials`)

Verificar que `apps/api/src/index.ts` tenga:

```ts
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}))
```

## Licencia

Privada y propietaria. Todos los derechos reservados.

---

**Versión:** 0.1.0 (Fase A)
**Mantenedor:** [Tu nombre / equipo](mailto:tu@email.com)
