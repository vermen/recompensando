# familayala

React 19 + Vite 8 + TypeScript 6 SPA. Sin backend ni Supabase conectado; routing SPA con React Router v7 (Data mode). No test framework.

## Commands

- `npm run dev` — Vite dev server with HMR.
- `npm run build` — `tsc -b && vite build`. This is the only typecheck; there is no `typecheck` script.
- `npm run lint` — ESLint flat config from `eslint.config.js`. No formatter or test script exists.

## Toolchain quirks

- Entry chain: `index.html` -> `src/main.tsx` -> `src/router.tsx` -> componentes en `src/components/features/`. `src/App.tsx` quedó sin uso y no existe `App.css`.
- `public/icons.svg` y `public/favicon.svg` deben quedarse en la raíz de `public/`; `index.html` referencia `/favicon.svg`.
- React Compiler is enabled in `vite.config.ts` via `babel({ presets: [reactCompilerPreset()] })` placed after `react()`, not via plugin-react options. Do not add a second Babel/React transform.
- `resolve.dedupe` en `vite.config.ts` incluye `react-router`: sin él, el build de producción duplica React Router y los hooks fallan fuera de `<Router>`.
- `tsconfig.json` is a solution file (`files: []`). Compiler options live in `tsconfig.app.json` and `tsconfig.node.json`; editing the root file changes nothing.
- Both child configs set `verbatimModuleSyntax`, `erasableSyntaxOnly`, `allowImportingTsExtensions`, `noUnusedLocals` and `noUnusedParameters`. Use `import type` for types, avoid enums/namespaces/parameter properties, keep `.tsx` extensions in imports (see `src/main.tsx`), and remove unused symbols or the build fails.

## Spec-driven workflow

- Use `/spec` to write specs and `/spec-impl` to implement them. Both are skills in `.agents/skills/`, hidden from auto-discovery by `disable-model-invocation: true`; load them with the `skill` tool using IDs `spec` / `spec-impl`, or mention `@spec` / `@spec-impl`. Se vendorizan desde `Klerith/fernando-skills`; actualizar desde esa fuente, no a mano.
- Las skills `supabase` y `supabase-postgres-best-practices` también están en `.agents/skills/`; se instalaron con `npx skills add supabase/agent-skills`. `skills-lock.json` registra **dos orígenes**: `Klerith/fernando-skills` y `supabase/agent-skills`. Actualizar cada una desde su repo. Cargar `supabase-postgres-best-practices` antes de escribir o cambiar SQL/DDL, y `supabase` para Auth, RLS, CLI y MCP.
- Their inline shell context blocks (`date +%F`, `ls specs/`) and `$ARGUMENTS` are Claude Code syntax that OpenCode does not expand. Obtain the date, the `specs/` listing and the feature description yourself before following the phases.
- Specs live at `specs/NN-slug.md`. `specs/.spec-config.yml` controls `AutoCreateBranch` (default `true`) and `AutoCommitSteps` (default `false`). `/spec` saves only `Borrador`/`Draft`; `/spec-impl` refuses any state that does not mean approved and creates branch `spec-NN-slug`.
- Use `@spec-verifier <spec-path>` to audit acceptance criteria against code and mockups. It is a subagent at `.opencode/agents/spec-verifier.md`; it gathers evidence and never commits.
- The repo is a Git repository on `main`. `/spec-impl` requires a clean working tree, so commit the spec after changing its state to approved and before running it.

## MCPs

- **Playwright**: every screenshot, snapshot, console log and trace must land in `.playwright-mcp/`. Enforced by `--output-dir .playwright-mcp` in the global `~/.config/opencode/opencode.jsonc`; the folder is gitignored. Do not write Playwright artifacts elsewhere.
- **Context7**: use it to keep framework documentation current instead of relying on training data.
- **Supabase**: MCP remoto en `opencode.json` (raíz) con OAuth, `features=docs,database` y `read_only=true`. Tools disponibles: `execute_sql`, `list_tables`, `list_migrations`, `list_extensions` y `search_docs`. Antes de cualquier DDL, inspeccionar con `list_tables` y cargar `supabase-postgres-best-practices`. Quitar `read_only` solo para aplicar migraciones. Nunca commitear credenciales; `service_role` jamás en el frontend.

## Estado del proyecto

- Specs implementadas: 01 home, 02 interfaz cinematográfica, 03 login, 04 activación + router + proxy, 05 familiares y amigos, 06 asignación múltiple de puntos, 07 tabla `participants` en Supabase, 08 usuario staff y rol admin, 09 conexión de React con Supabase y login real, 10 esquema de puntos en Supabase, 11 conexión de React con puntos en Supabase, 12 sidebar y navegación por módulos, 13 CRUD de buenas acciones, 14 CRUD de participantes, 15 unificar participantes en home, 16 fotos de participantes, 17 listado de usuarios, 18 Mis Puntos por sesión, 19 solicitudes de puntos con aprobación, 20 aprobación parcial de solicitudes, 21 recordarme funcional y contraseña visible en el login.
- Sin specs en borrador.
- La grilla muestra participantes nucleares, familiares y amigos. «Agregar Puntos» permite marcar varias buenas acciones y asignar la suma. Cabecera y totales del reporte se derivan del participante seleccionado.
- Persistencia actual: los 8 participantes base, el catálogo, las recompensas, los puntos y el historial se leen de Supabase; los participantes agregados con código mock siguen en `localStorage` (`recompensando:participantes:v1`) y no pueden recibir puntos. Las asignaciones se escriben con la RPC `assign_points`, que exige rol `admin`. El login usa Supabase Auth. El catálogo de buenas acciones se administra en `/buenas-acciones` (solo `admin`) y las bajas son lógicas (`active = false`). Los participantes se administran en `/participantes` (solo `admin`) con la misma baja lógica; la home oculta los inactivos. Las solicitudes de puntos se envían con `request_points`; el `admin` las revisa en `/solicitudes` y puede aprobar solo las acciones válidas con `review_point_request`.
- UI con shadcn/ui en `src/components/ui/` y `components.json`. No activar los bloques shadcn del dashboard de Supabase: ya existen esos componentes.

## Base de datos

- Diseño, cardinalidad y 3FN: `supabase/README.md`. Referencia adjunta como `db` en `opencode.json`.
- Cambios aplicados: `supabase/migrations/` es la fuente de verdad del historial; no editar ni borrar una migración ya aplicada. Para revertir, crear una migración compensatoria con timestamp posterior.
- `supabase/schema.sql` describe el estado objetivo completo; no se ejecuta directamente. El `.md` es para compartir el diseño.
- `supabase/config.toml` fija `project_id` y Postgres 17. CLI v3 verificado en 3.4.0 vía `npx supabase`: local por defecto (`start`, `migration up`, `db reset`, `migration down --last 1`); para hosted requiere `--remote` y `--yes`. El remoto de este repo se cambia con el MCP alternando `read_only`.
- El esquema remoto tiene `participants`, `user_roles`, `good_actions`, `point_assignments`, `point_assignment_items`, `rewards`, `invitations`, `point_requests` y `point_request_items`, más las vistas `participant_points`, `participant_history`, `participant_monthly_totals` y `point_request_details` con `security_invoker`. Los puntos y el historial se derivan de vistas; las escrituras de asignaciones exigen rol `admin` en `user_roles`, y la revisión de solicitudes permite aprobar solo las acciones válidas.

## Config local de OpenCode

- `opencode.json` en la raíz usa sintaxis V2: `commands`, `references` y `mcp.servers`. No usar las formas deprecadas `command`, `permission` ni `mcp.<nombre>`.
- La config global `~/.config/opencode/opencode.jsonc` conserva `context7` y `playwright`; la config del proyecto se fusiona con ella.