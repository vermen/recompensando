# SPEC 04 — Página de activación de cuenta con rutas y proxy

> **Estado:** Borrador
> **Dependencias:** SPEC 03
> **Fecha:** 2026-11-28
> **Objetivo:** Crear `/activar-cuenta` como réplica visual de
> `references/plantilla-activar-cuenta.png`, agrupar login y activación en
> `src/components/features/auth/`, conectarlos con enlaces del router y
> dejar el proxy de API listo, sin Supabase ni persistencia.

## Por qué existe este spec

El SPEC 03 entregó el login. Esta spec añade la activación y, a petición
del usuario, introduce el manejador de rutas desde ahora para que futuras
pantallas se agreguen sin cambiar el modelo de entradas HTML. La seguridad
de las llamadas a API se resuelve con `server.proxy` de Vite, sin
middlewares propios. Supabase y la base de datos quedan para otro spec.

## Alcance

**Incluye:**

- Instalar `react-router` v7 y crear `src/router.tsx` con
  `createBrowserRouter` y tres rutas: `/` (Home), `/login` (Login) y
  `/activar-cuenta` (ActivarCuenta), más `*` → redirect a `/`.
- `src/main.tsx` monta `<RouterProvider router={router} />` dentro de
  `StrictMode`. Se usa Data mode, sin plugin de framework ni SSR.
- Eliminar `login.html` y `src/login.tsx`; `index.html` vuelve a ser la
  única entrada y se retira el `build.rollupOptions.input` del SPEC 03.
- `src/components/features/auth/Login.tsx` y
  `src/components/features/auth/ActivarCuenta.tsx`: ambas pantallas en
  una sola carpeta de dominio.
- Renombrar `.login-page` a `.auth-page` en `index.css` y en ambos
  componentes, compartiendo el shell cinematográfico sin duplicar CSS.
- En `vite.config.ts`, `server.proxy` y `preview.proxy` para `/api/*`:
  `target` leído con `loadEnv`, `changeOrigin: true` y `rewrite` que
  quita el prefijo `/api`. Sin `configureServer` ni middlewares.
- Plantilla de activación: fondo cinematográfico, cabecera «Familia
  Ayala» con «Ayala» dorado y «RECOMPENSAS EN FAMILIA», tarjeta con borde
  azul/acero y glow dorado, icono de sobre con check, «Activa tu cuenta»,
  «¡Estás a un paso de unirte a Familia Ayala!», el texto del código,
  bloque «Te invitó a unirse / Mamá (Diana Ayala)», campos de código,
  correo y contraseña, casilla de términos, botón «Activar mi cuenta» y
  pie «¿Ya tienes una cuenta? Iniciar sesión».
- Datos mock precargados: código `7 K 4 P 9`, correo
  `dipaduor@gmail.com`, invitadora Diana Ayala. Sin guardar nada.
- Enlaces reales: `<Link to="/activar-cuenta">` desde el login y
  `<Link to="/login">` desde la activación.
- Validación nativa (`required` en código, correo, contraseña y
  términos). Envío válido → `navigate('/login')`.
- Diseño responsive apilado por debajo de 768 px y
  `prefers-reduced-motion`.
- Evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Supabase, base de datos, envío real de códigos y autenticación real.
- Persistencia en `localStorage` o `sessionStorage`.
- Autorización de rutas: se definirá cuando exista Supabase.
- Implementación del proxy en producción (reverse proxy/edge).
- Backend, router distinto, canje de recompensas y cambios en la home.

## Modelo de datos

No se introduce ninguna estructura persistente. Estado local:
```ts
type ActivationState = {
  code: string
  email: string
  password: string
  accepted: boolean
}
```

Valores iniciales: código `7 K 4 P 9`, correo `dipaduor@gmail.com`,
contraseña vacía, `accepted: false`. El invitador es texto fijo:
«Mamá (Diana Ayala)».

## Plan de implementación

1. Instalar `react-router` v7. Crear `src/router.tsx` con
   `createBrowserRouter` y `src/main.tsx` con `RouterProvider`.
   Verificar que `/` sigue mostrando la home.
2. Eliminar `login.html` y `src/login.tsx`; retirar el input múltiple de
   `vite.config.ts`. Verificar que `npm run build` genera solo
   `dist/index.html`.
3. Crear `src/components/features/auth/`, mover `Login.tsx`, crear
   `ActivarCuenta.tsx`. Renombrar `.login-page` a `.auth-page`.
   Verificar que `/login` carga.
4. Configurar `server.proxy` y `preview.proxy` en `vite.config.ts` con
   `loadEnv`, ruta `/api/*`, `changeOrigin` y `rewrite`. Verificar que
   no se usa `configureServer` ni middleware propio.
5. Reconstruir el panel de activación siguiendo la plantilla PNG con los
   datos mock acordados.
6. Sustituir los saltos por `<Link>`: login → `/activar-cuenta`,
   activación → `/login`. El envío válido usa `navigate('/login')`.
   Adaptar el banner de la home a `useSearchParams()`.
7. Verificar responsive a 375/768/1200 px, reduced-motion, sin storage
   escrito, lint y build.
8. Guardar capturas, snapshots y logs de Playwright en
   `.playwright-mcp/`.

## Criterios de aceptación

- [ ] `/` muestra la home sin errores en consola.
- [ ] `/login` y `/activar-cuenta` funcionan como rutas SPA.
- [ ] `/login.html` ya no existe; `dist/` contiene solo `index.html`.
- [ ] `Login.tsx` y `ActivarCuenta.tsx` están en `features/auth/`.
- [ ] `createBrowserRouter` y `RouterProvider` están implementados; `*`
      redirige a `/`.
- [ ] No se usa `@react-router/dev/vite` ni framework mode.
- [ ] `vite.config.ts` define `server.proxy` y `preview.proxy` para
      `/api/*` con `changeOrigin` y `rewrite`.
- [ ] No aparece `configureServer` ni middleware propio en el repo.
- [ ] Las rutas futuras pueden añadirse al array de `src/router.tsx`.
- [ ] La activación reproduce la cabecera y la tarjeta de la plantilla.
- [ ] El título dice «Activa tu cuenta» y el subtítulo «¡Estás a un paso
      de unirte a Familia Ayala!».
- [ ] El código `7 K 4 P 9` es editable y el correo es
      `dipaduor@gmail.com`.
- [ ] El invitador dice «Mamá (Diana Ayala)».
- [ ] La casilla de términos es `required` y el botón dice
      «Activar mi cuenta».
- [ ] «Activá tu cuenta» del login lleva a `/activar-cuenta`.
- [ ] «Iniciar sesión» de la activación lleva a `/login`.
- [ ] Con campos inválidos o términos sin marcar no hay navegación.
- [ ] Con datos válidos se navega a `/login` inmediatamente.
- [ ] No se escribe en `localStorage` ni en `sessionStorage`.
- [ ] La home sigue mostrando el banner con `?login=ok` y no sin él.
- [ ] Por debajo de 768 px la tarjeta se adapta sin scroll horizontal a
      375 px.
- [ ] `prefers-reduced-motion: reduce` anula las transiciones.
- [ ] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Capturas y logs de Playwright están dentro de `.playwright-mcp/`.

## Decisiones

- **Sí:** React Router v7 en Data mode con `createBrowserRouter`.
- **Sí:** rutas `/`, `/login`, `/activar-cuenta` y fallback `*`.
- **Sí:** una sola entrada `index.html`; se eliminan los HTML de login.
- **Sí:** `server.proxy`/`preview.proxy` para `/api/*`, sin middlewares.
- **Sí:** `loadEnv` para el target; nunca secretos escritos en la config.
- **Sí:** agrupar ambas pantallas en `features/auth/`.
- **Sí:** clon visual exacto de `plantilla-activar-cuenta.png`.
- **Sí:** datos mock de Diana y `dipaduor@gmail.com`.
- **No:** Supabase, persistencia ni autorización de rutas en esta spec.
- **No:** selector de rol.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Eliminar entradas HTML rompa links guardados | Redirect temporal de `/login.html` a `/login` en el servidor de desarrollo si se necesita. |
| El proxy solo existe en dev/preview | Documentar que producción requiere el mismo rule en un reverse proxy. |
| React Router y React Compiler se peleen | Usar Data mode sin plugin de Vite; verificar `npm run build`. |
| La tarjeta se desborde en móvil | `max-w`, padding reducido y media query <768 px. |

## Lo que **no** está en este spec

- Supabase ni autenticación real: va en su propio spec.
- Autorización de rutas y persistencia.
- Selector de rol.
- Reverse proxy de producción.

Cada uno de esos puntos, si se implementa, va en su propio spec.
