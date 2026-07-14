# SNCV Web

Frontend web desktop del Sistema Nacional de Control de Vacunas (SNCV).
Construido con React 18 + Vite + TypeScript + Tailwind CSS.

## Stack

- **React 18** con Vite
- **React Router v6** con rutas protegidas por rol
- **TanStack Query v5** para fetch, cache y sincronización
- **React Hook Form + Zod** para formularios y validación
- **Axios** para HTTP, con refresh automático
- **Tailwind CSS** con tokens de diseño "Expediente clínico"
- **MSW** para mockear la API en desarrollo

## Estructura

```
src/
├── api/              # funciones de fetch (auth, vacunas, tenants)
├── components/
│   ├── ui/           # primitivos: Button, Input, Card, Dialog, Toast, etc.
│   ├── layout/       # AppShell, Sidebar, TopBar
│   └── feedback/     # ErrorBoundary
├── hooks/            # useAuth, useTenant, useVacunas, useDebouncedValue
├── mocks/            # MSW handlers, fixtures, browser worker
├── pages/
│   ├── auth/         # Login, Register (multi-paso), Verify-OTP
│   ├── personal/     # Fase A: Dashboard, Vacunas, Historial
│   └── errors/       # Unauthorized, NotFound
├── router/           # BrowserRouter + guards
├── store/            # AuthContext, TenantContext, queryClient
├── styles/           # globals.css con directivas Tailwind
├── lib/              # cn() (classnames helper)
├── app.tsx           # raíz con providers
└── main.tsx          # bootstrap + MSW start
```

## Comandos

```bash
# Desde la raíz del monorepo
pnpm dev              # arranca Vite en http://localhost:5173
pnpm typecheck        # tsc --noEmit
pnpm lint             # eslint
pnpm build            # build de producción
```

## Variables de entorno

`apps/web/.env.development` (incluido en el repo):
```
VITE_API_BASE_URL=http://localhost:3001/api
VITE_ENABLE_MOCKS=true
```

- `VITE_API_BASE_URL` — base del backend
- `VITE_ENABLE_MOCKS=true` — activa MSW en desarrollo

## Credenciales de prueba (MSW)

| Email | Resultado |
|---|---|
| `maria.lopez@sncv.cl` | Login OK, rol `personal_salud` |
| cualquier otro email registrado | 401 |
| código OTP `123456` | Verificación OK |
| contraseña cualquiera ≥ 8 chars | Aceptada en login |

15 vacunas pendientes + 5 históricas (verificadas y rechazadas) se cargan
en el fixture de MSW. Puedes filtrar por brigada o tipo de vacuna en
`/vacunas`.

## Convenciones clave

- **Token JWT en memoria**, refresh en cookie httpOnly. Nunca localStorage.
- **`tenant_id` siempre del `TenantContext`**, nunca hardcoded.
- **Lógica en custom hooks** (`useVacunas`, `useVerificarVacuna`).
- **Errores vía React Query + `<ErrorBoundary>` global**.
- **Cero boolean props**: variantes explícitas (`<Button variant="primary">`).
- **Archivos kebab-case**, componentes PascalCase.
- **Componentes <150 líneas** o divididos.
- **Sin barrel imports**: importar del archivo concreto.

## Tipografía

- `font-display` (Sora) — títulos, headers, nombres de centro
- `font-body` (Inter) — tablas, formularios, párrafos
- `font-mono` (JetBrains Mono) — RUT, IDs de vacuna, fechas técnicas

## Flujo de Fase A verificado

1. `POST /auth/login` → guarda sesión, redirige a `/dashboard`
2. `GET /me/centros` → setea tenant activo, muestra en TopBar
3. `GET /vacunas?estado=pendiente` → bandeja con filtros
4. Click en fila → `GET /vacunas/:id` → detalle con evidencia
5. "Confirmar" o "Rechazar" → mutación + invalidación de cache + toast
6. `GET /vacunas/historial` → tabla con filtros de fecha y resultado
