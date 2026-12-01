# SPEC 12 — Sidebar y navegación por módulos

> **Estado:** Implemented
> **Dependencias:** SPEC 03, SPEC 08, SPEC 09, SPEC 11
> **Fecha:** 2026-12-01
> **Objetivo:** Añadir un layout con sidebar que organice la navegación de la app por módulos y muestre u oculte opciones según el rol del usuario, sin implementar todavía los formularios de esos módulos.

## Por qué existe este spec

La app tiene una sola pantalla: la home con la grilla, la asignación de puntos y el reporte. El botón «Unirme con invitación» usa un código fijo y guarda en `localStorage`. Para poder añadir módulos de buenas acciones, participantes y usuarios sin rehacer la interfaz cada vez, hace falta primero una navegación gobernada por rol. Los formularios reales se escribirán en specs posteriores.

## Alcance

**Incluye:**

- Layout `AppLayout` con `<Outlet />` y sidebar lateral fijo en escritorio.
- Drawer colapsable en móvil con control de apertura y cierre.
- Cuatro rutas: `/` (Inicio), `/buenas-acciones`, `/participantes` y `/usuarios`.
- Pantallas mínimas «Próximamente» para las tres rutas nuevas.
- Ítems de administración visibles solo cuando `fetchCurrentUserRole()` devuelve `admin`; un usuario `member` ve únicamente Inicio.
- Marcado visual de la ruta activa en el menú.
- Correo del usuario y «Cerrar sesión» movidos al pie del sidebar.
- `RequireSession` aplicado una sola vez al layout, de modo que todas las rutas hijas queden protegidas.
- El botón «Unirme con invitación» permanece en la home con su comportamiento actual.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- CRUD de `good_actions`: alta, edición y desactivación desde la UI.
- Alta real de participantes, canje de invitaciones ni uso de la tabla `invitations`.
- Creación de usuarios de Supabase Auth ni gestión de `user_roles`.
- Cambios en la base de datos, migraciones, RLS, RPC ni funciones SQL.
- Cambios en la asignación de puntos ni en el reporte de la home.
- Cambios en login, activación de cuenta ni guards de ruta existentes.

## Modelo de datos

No se crean estructuras nuevas. Se consume `fetchCurrentUserRole()` de `src/lib/userRoleRepository.ts` (SPEC 11), que devuelve `'admin' | 'member' | null`.

Definición del menú en `src/components/layout/nav-items.ts`:

```ts
export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  adminOnly: boolean
}
```

| Ruta | Etiqueta | `adminOnly` | Contenido |
|---|---|---|---|
| `/` | Inicio | `false` | `Home` existente |
| `/buenas-acciones` | Buenas acciones | `true` | Placeholder |
| `/participantes` | Participantes | `true` | Placeholder |
| `/usuarios` | Usuarios | `true` | Placeholder |

Archivos que aparecen o cambian:

- `src/components/layout/AppLayout.tsx` (nuevo): layout con `Outlet`, rol del usuario y estado del drawer.
- `src/components/layout/Sidebar.tsx` (nuevo): navegación filtrada por rol, estado activo y pie con identidad.
- `src/components/layout/nav-items.ts` (nuevo): lista de `NavItem`.
- `src/components/features/PlaceholderPage.tsx` (nuevo): título y mensaje «Próximamente».
- `src/router.tsx`: rutas anidadas bajo `AppLayout` con `RequireSession`.
- `src/components/features/Home.tsx`: cabecera sin correo ni logout.

## Plan de implementación

1. Crear `src/components/layout/nav-items.ts` con los cuatro `NavItem` y verificar `npm run build`.
2. Crear `src/components/layout/AppLayout.tsx` con `Outlet`, obtención del rol y estado del drawer móvil; verificar build.
3. Crear `src/components/layout/Sidebar.tsx` con filtrado `adminOnly`, marcado de ruta activa, control móvil y pie con correo y logout; verificar build.
4. Crear `src/components/features/PlaceholderPage.tsx` con el título del módulo pendiente; verificar build.
5. Actualizar `src/router.tsx` con las rutas anidadas bajo `AppLayout` y `RequireSession`, manteniendo `/activar-cuenta` pública y `*` redirigiendo a `/`.
6. Actualizar `Home.tsx` para quitar correo y logout del header, conservando «Mis Puntos» y «Unirme con invitación».
7. Ejecutar `npm run lint` y `npm run build`; probar en navegador navegación, ruta activa, colapso móvil, logout y ocultamiento de opciones para `member`; guardar capturas, snapshots y logs en `.playwright-mcp/`.
8. Marcar los criterios verificados, cambiar el estado del spec a `Implemented` y hacer commit en la rama `spec-12-sidebar-y-navegacion`.

## Criterios de aceptación

- [x] Existen `AppLayout.tsx`, `Sidebar.tsx`, `nav-items.ts` y `PlaceholderPage.tsx` con las responsabilidades descritas.
- [x] Las rutas `/`, `/buenas-acciones`, `/participantes` y `/usuarios` están anidadas bajo `AppLayout` y protegidas por `RequireSession`.
- [x] Sin sesión, cualquiera de esas rutas redirige a `/login`.
- [x] `/activar-cuenta` sigue siendo pública y `*` sigue redirigiendo a `/`.
- [x] Un usuario con rol `admin` ve los cuatro ítems del menú.
- [x] Un usuario sin rol `admin` ve solo el ítem Inicio; los ítems `adminOnly` no se renderizan en el DOM.
- [x] El ítem de la ruta actual queda marcado como activo al navegar.
- [x] En móvil existe un control para abrir y cerrar el menú, y al elegir una ruta el menú se cierra.
- [x] El pie del sidebar muestra el correo del usuario y «Cerrar sesión»; tras logout la app vuelve a `/login`.
- [x] La home ya no muestra correo ni logout en su cabecera.
- [x] El botón «Unirme con invitación» sigue visible en la home con su comportamiento actual.
- [x] Las rutas `/buenas-acciones`, `/participantes` y `/usuarios` muestran una pantalla «Próximamente» con el título del módulo.
- [x] Asignar puntos y abrir el reporte desde `/` siguen funcionando igual que en la SPEC 11.
- [x] No se modificaron migraciones, esquema remoto, RPC ni políticas de Supabase.
- [x] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Capturas, snapshots y logs de la verificación en navegador están en `.playwright-mcp/`.

> **Nota de verificación:** los criterios 1–15 están respaldados por revisión de código, ejecución de `lint`/`build` y comprobación manual del usuario con una cuenta `member`. El criterio 16 queda pendiente: `.playwright-mcp/` no contiene artefactos de esta spec (fecha máxima 30/11/2026). Las capturas descritas en el plan deben generarse para cerrarlo formalmente.

## Decisiones

- **Sí:** sidebar lateral con drawer en móvil; escala mejor que una barra superior al añadir módulos.
- **Sí:** solo el rol `admin` ve Buenas acciones, Participantes y Usuarios; un `member` ve Inicio.
- **Sí:** pantallas «Próximamente» en esta spec; los CRUD van en specs separadas.
- **Sí:** correo y logout al pie del sidebar; la cabecera de la home se simplifica.
- **Sí:** el código mock de invitación se queda en la home hasta la spec de participantes reales.
- **No:** escribir en Supabase, crear usuarios ni tocar migraciones en esta spec.
- **No:** cambiar el flujo de asignación de puntos ni el reporte.
- **No:** una sola spec con los tres módulos completos; sería demasiado grande.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Duplicar guards de sesión en cada ruta | `RequireSession` se aplica una sola vez en el layout que envuelve a `Outlet`. |
| Mostrar opciones de admin antes de conocer el rol | Los ítems `adminOnly` se ocultan mientras `fetchCurrentUserRole()` no devuelve `admin`. |
| Ruta activa incorrecta con rutas anidadas | Comparar la ruta actual con el `to` de cada `NavItem` de forma explícita. |
| La regla `react-hooks/set-state-in-effect` al cargar el rol | Carga puntual con justificación, igual que en la SPEC 11, o derivación del rol desde el layout. |
| Perder el botón de invitación al mover la cabecera | Se conserva en la home y se verifica explícitamente en los criterios. |

## Lo que **no** está en este spec

- Formularios de buenas acciones, participantes ni usuarios.
- Invitaciones reales ni creación de cuentas desde la UI.
- Cambios en Supabase, Auth ni migraciones.
- Cambios en la lógica de puntos ni en el reporte.

Cada uno de esos puntos, si se implementa, va en su propio spec.

Idea registrada para una spec futura: ocultar el sidebar completo para `member` y dejar un acceso directo a «Inicio» en la cabecera.
