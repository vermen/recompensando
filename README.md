# Recompensando

Aplicación web familiar para registrar buenas acciones, asignar puntos y canjear recompensas entre padres, hijos y allegados. Es una SPA de React que habla directamente con Supabase: no hay backend propio.

![Pantalla principal de Recompensando](references/plantilla-familayala.png)

## Qué hace

- **Login real** con Supabase Auth, opción «recordarme» y contraseña visible.
- **Home familiar** con participantes nucleares, familiares y amigos, saldo de puntos e historial.
- **Asignación múltiple de puntos**: se marcan varias buenas acciones y se asigna la suma en una sola operación.
- **Catálogo de buenas acciones** administrable con baja lógica.
- **Gestión de participantes** con foto, tipo de vínculo y baja lógica.
- **Solicitudes de puntos**: un integrante propone acciones y un administrador las aprueba total o parcialmente.
- **Mis Puntos por sesión** para consultar lo acumulado.
- **Listado de usuarios** y roles.
- **Interfaz cinematográfica** responsive con navegación lateral por módulos.

## Capturas

| Home familiar | Login |
| --- | --- |
| ![Home](references/plantilla-familayala.png) | ![Login](references/plantilla-login.png) |

| Catálogo de acciones | Reporte de puntos |
| --- | --- |
| ![Buenas acciones](references/lista-buenas-acciones.png) | ![Reporte](references/reporte.png) |

## Stack

| Capa | Tecnología |
| --- | --- |
| UI | React 19, React Compiler, Tailwind CSS 4, shadcn/ui, Lucide |
| Routing | React Router 7 (Data mode) |
| Build | Vite 8, TypeScript 6 |
| Datos | Supabase (Postgres 17, Auth, Storage, PostgREST, RPC) |
| Despliegue | Vercel (estático) |

## Arquitectura

```
Navegador
  │
  ├── Vercel ── entrega la SPA compilada (HTML/JS/CSS)
  │
  └── supabase-js ── HTTPS ──► Supabase
                                ├── Auth (JWT)
                                ├── PostgREST (tablas y vistas)
                                ├── RPC (assign_points, request_points, review_point_request)
                                └── Postgres con Row Level Security
```

La clave publicable viaja en el bundle por diseño. La autorización no depende de ocultarla: cada operación pasa por **RLS** y por funciones RPC que verifican `auth.uid()` y el rol del usuario. La clave `service_role` nunca toca el frontend.

## Seguridad y modelo de datos

- Las 9 tablas tienen RLS activo. Las lecturas se permiten solo a usuarios autenticados; las escrituras, solo a administradores.
- Las asignaciones se escriben mediante `assign_points`, que exige rol `admin` en `user_roles`.
- Las solicitudes usan `request_points` y `review_point_request`; la revisión admite aprobación parcial y descarta acciones inválidas.
- Los puntos y el historial se derivan de vistas con `security_invoker = true`, de modo que respetan las políticas de las tablas base.
- El diseño normalizado (3FN), la cardinalidad y las decisiones de modelado están en [`supabase/README.md`](supabase/README.md).

## Desarrollo guiado por especificaciones con IA

El proyecto se construyó con un flujo *spec-driven*: cada funcionalidad se describe y aprueba antes de implementarse.

- [`specs/`](specs/) contiene las 21 especificaciones del producto, con criterios de aceptación verificables.
- [`.agents/skills/`](.agents/skills/) incluye las skills de `spec`, `spec-impl`, `supabase` y `supabase-postgres-best-practices`.
- [`.opencode/agents/spec-verifier.md`](.opencode/agents/spec-verifier.md) define un subagente que audita los criterios contra el código.
- [`AGENTS.md`](AGENTS.md) documenta comandos, restricciones del toolchain y estado del proyecto para agentes de IA.
- [`opencode.json`](opencode.json) configura los comandos `/spec` y `/spec-impl`, la referencia de base de datos y el MCP de Supabase.

## Desarrollo local

Requiere Node 22.12 o superior.

```bash
npm install
```

Crea un `.env` a partir de la plantilla y rellena los dos valores públicos del proyecto de Supabase:

```bash
cp .env.template .env
```

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<key>
```

```bash
npm run dev      # servidor de desarrollo
npm run build    # tsc -b && vite build (único typecheck)
npm run lint     # ESLint
npm run preview  # sirve el build
```

La contraseña de Postgres (`SUPABASE_DB_PASSWORD`) solo se usa para comandos de CLI y nunca se versiona.

## Base de datos

- [`supabase/migrations/`](supabase/migrations/) es la fuente de verdad del historial de cambios.
- [`supabase/schema.sql`](supabase/schema.sql) describe el estado objetivo completo.
- [`supabase/README.md`](supabase/README.md) explica el diseño relacional.
- `supabase/config.toml` fija el proyecto y Postgres 17.

```bash
npx supabase start
npx supabase migration up
npx supabase db reset
```

## Despliegue

El sitio se despliega como estático en Vercel:

1. Importa el repositorio en Vercel (framework detectado: Vite).
2. Define `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` en Production y Preview.
3. Despliega. [`vercel.json`](vercel.json) reescribe las rutas a `index.html` para que React Router funcione al refrescar.
4. En Supabase, configura el dominio de Vercel como *Site URL* y añade las redirect URLs.

## Estructura del proyecto

```
src/
  components/
    features/     # home, auth, participantes, buenas acciones, solicitudes, usuarios
    ui/           # componentes shadcn/ui
  hooks/          # estado de la vista familiar y sesión
  lib/            # acceso a Supabase y repositorios
  router.tsx      # rutas de la SPA
supabase/         # migraciones, esquema y diseño
specs/            # especificaciones funcionales
.agents/skills/   # skills de desarrollo asistido por IA
.opencode/        # subagentes y configuración de OpenCode
```

## Limitaciones conocidas

- La pantalla `/activar-cuenta` es una maqueta visual: los usuarios se crean desde el dashboard de Supabase.
- Los participantes agregados con el flujo mock viven en `localStorage` y no reciben puntos; los participantes reales se persisten en Supabase.
- No hay framework de tests automatizados.
- El plan gratuito de Supabase pausa el proyecto tras varios días sin actividad.

---

Proyecto personal y familiar. Desarrollado con React, Supabase y un flujo de trabajo asistido por IA basado en especificaciones.
