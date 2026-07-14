SNCV — Sistema Nacional de Control de Vacunas
Sistema web SaaS multi-tenant para la gestión, registro y seguimiento del esquema de vacunación infantil en Honduras. Permite a centros de salud registrar y validar vacunas aplicadas, y a padres o encargados consultar el historial de vacunación de sus hijos.

Estructura del monorepo
sncv/
├── apps/
│   ├── web/          # Frontend — React 18 + Vite + TypeScript
│   └── api/          # Backend — Node.js + Express + PostgreSQL
└── packages/
    └── shared/       # Tipos, schemas Zod, constantes y utils compartidos

Stack tecnológico
Frontend (apps/web)

React 18 + Vite + TypeScript
React Router v6 con guards por rol
TanStack Query v5 para fetch y cache
React Hook Form + Zod para formularios y validación
Axios con refresh automático de JWT
Tailwind CSS con design system propio
MSW v2 para mocks en desarrollo

Backend (apps/api)

Node.js + Express + TypeScript
PostgreSQL con node-postgres (pg)
JWT con access token en memoria + refresh token en cookie httpOnly
bcryptjs para hashing de contraseñas y OTP
cookie-parser + helmet + cors

Shared (packages/shared)

Tipos TypeScript alineados con el esquema de BD
Schemas de validación Zod reutilizables en frontend y backend
Constantes del sistema (roles, estados de vacuna, tipos de vacuna)
Utilidades de formato (fechas, edad, nombre completo)


Requisitos

Node.js 20+
pnpm 9+
PostgreSQL 15+


Instalación
bash# Clonar el repositorio
git clone https://github.com/tu-usuario/sncv.git
cd sncv

# Instalar todas las dependencias del monorepo
pnpm install

# Compilar el paquete shared
cd packages/shared && pnpm build && cd ../..

Configuración

Backend — copiar y completar las variables de entorno:
bashcp apps/api/.env.example apps/api/.env
bash# apps/api/.env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nombre_de_tu_bd
DB_USER=postgres
DB_PASSWORD=tu_contraseña
JWT_SECRET=string_aleatorio_minimo_32_caracteres
NODE_ENV=development

Frontend — ya incluye .env.development listo para desarrollo local:
bash# apps/web/.env.development
VITE_API_BASE_URL=http://localhost:3001/api

Base de datos
El esquema completo está en EsquemaBD.sql y los datos de prueba en insert_datos_prueba.sql.

# Crear la base de datos
psql -U postgres -c "CREATE DATABASE nombre_de_tu_bd;"

# Aplicar el esquema
psql -U postgres -d nombre_de_tu_bd -f EsquemaBD.sql

# Cargar datos de prueba
psql -U postgres -d nombre_de_tu_bd -f insert_datos_prueba.sql

Correr el proyecto
Necesitás dos terminales:

# Terminal 1 — backend en http://localhost:3001
pnpm api

# Terminal 2 — frontend en http://localhost:5173
pnpm dev
Verificar que el backend responde:
http://localhost:3001/api/health

Comandos disponibles
Desde la raíz del monorepo:
bashpnpm dev          # inicia el frontend (Vite)
pnpm api          # inicia el backend (nodemon + tsx)
pnpm typecheck    # typecheck de todos los workspaces
pnpm lint         # eslint en todos los workspaces
pnpm build        # build de producción del frontend

Roles del sistema
RolAccesopadre_encargadoConsulta historial y esquema de vacunación de sus hijospersonal_saludRegistra y valida vacunas desde la plataforma webpersonal_validacionConfirma o rechaza vacunas pendientesadministradorGestiona usuarios, centros y roles

Endpoints implementados
Auth
POST /api/auth/login          → login por número de identidad o código de empleado
POST /api/auth/register       → registro de padre con OTP por SMS
POST /api/auth/verify-otp     → verificación del código OTP
POST /api/auth/refresh        → renovar access token via cookie httpOnly
GET  /api/auth/me             → datos del usuario autenticado
Centros
GET  /api/me/centros          → centros de salud vinculados al usuario
Padre
GET  /api/padres/me/hijos     → hijos del padre con estado de esquema de vacunación
Vacunas (en desarrollo)
GET  /api/vacunas             → lista paginada con filtros
GET  /api/vacunas/historial   → historial de aplicadas y rechazadas
GET  /api/vacunas/:id         → detalle completo con JOINs
POST /api/vacunas/:id/verificar → confirmar vacuna pendiente
POST /api/vacunas/:id/rechazar  → rechazar vacuna con motivo

Flujo de autenticación
Login (número de identidad / código de empleado)
  ↓
Backend valida credenciales contra BD
  ↓
Devuelve access token (1h) + refresh token en cookie httpOnly (7d)
  ↓
Frontend guarda access token en memoria (nunca localStorage)
  ↓
Axios interceptor renueva el token automáticamente antes de expirar
El registro de padres pasa por verificación OTP:
Register (datos personales)
  ↓
Backend crea usuario inactivo + genera OTP de 6 dígitos
  ↓
OTP se loguea en consola en desarrollo (en producción se envía por SMS)
  ↓
verify-otp activa el usuario y devuelve sesión

Estructura del frontend
apps/web/src/
├── api/              # funciones de fetch por entidad
├── components/
│   ├── auth/         # formularios de login por método
│   ├── layout/       # AppShell, Sidebar, Topbar, MobileShell, BottomNav
│   ├── ui/           # Button, Input, Card, Dialog, Toast, Table, Badge...
│   └── feedback/     # ErrorBoundary
├── hooks/            # useAuth, useTenant, useVacunas, usePadre, useIsMobile
├── mocks/            # MSW handlers y fixtures (solo en desarrollo)
├── pages/
│   ├── auth/         # Login, Register, VerifyOtp
│   ├── padre/        # Hijos, HijoDetail, Agenda, QR, Perfil
│   ├── personal/     # Dashboard, VacunasPendientes, VacunaDetail, Historial
│   └── errors/       # NotFound, Unauthorized
├── router/           # rutas + guards por rol
├── store/            # AuthContext, TenantContext, QueryClient
└── styles/           # globals.css

Decisiones de diseño
Multi-tenancy — cada centro de salud es un tenant. Los datos de vacunas siempre van scoped al centro donde se aplicaron. Un padre o personal puede estar vinculado a múltiples centros pero opera dentro de uno activo a la vez.
Identidad global — los usuarios (padres e infantes) existen una sola vez en la plataforma identificados por numero_identidad. La vinculación a centros es la capa tenant.
Consentimiento de vinculación — un centro no puede registrar vacunas a un infante sin que el padre haya aceptado la solicitud de vinculación. El flujo pasa por infantes_centros con estado pendiente → aceptada.
Sin app nativa — todo es web responsive. El padre accede desde el navegador de su celular, el personal desde desktop o móvil. No hay React Native ni PWA en esta versión.

Estado del proyecto
ÁreaEstadoAutenticación completa✅Registro con OTP✅Centros del usuario✅Hijos del padre✅Endpoints de vacunas🔄 En desarrolloFlujo de validación web🔄 En desarrolloRegistro de vacunas (personal)📋 PendienteFlujo de consentimiento padre-centro📋 PendienteNotificaciones📋 PendienteGeneración de PDF del carnet📋 PendienteDeploy a producción📋 Pendiente

Contribuir
Este proyecto usa un flujo de trabajo por issues y ramas:

# Crear rama para una issue
git checkout -b feature/BE-01-endpoints-vacunas

# Al terminar, abrir Pull Request hacia main
Convenciones de commits:
feat: descripción    → nueva funcionalidad
fix: descripción     → corrección de bug
chore: descripción   → mantenimiento, dependencias
refactor: descripción → refactor sin cambio de comportamiento# Sistema_Hospitalario
