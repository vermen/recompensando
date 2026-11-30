# SPEC 09 — Conexión de React con Supabase y login real

> **Estado:** Implemented
> **Dependencias:** SPEC 03, SPEC 07, SPEC 08
> **Fecha:** 2026-11-30
> **Objetivo:** Sustituir el login demo por autenticación real contra Supabase Auth, mantener la sesión en el cliente y leer los participantes desde Supabase, conservando puntos e historial en `localStorage`.

## Por qué existe este spec

Las specs 03 y 04 dejaron el login y la activación como mocks, y la SPEC 08 creó el usuario staff y su rol en Supabase. Falta el puente: instalar el SDK, configurar el cliente, reaccionar a la sesión y reemplazar los participantes mock por las filas reales de `public.participants`. Sin esto no se puede probar el usuario creado en el Dashboard.

## Alcance

**Incluye:**

- Instalar `@supabase/supabase-js` con su lockfile.
- Variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`, con `.env.template` versionado y `.env` ignorado por git.
- Cliente de Supabase en `src/lib/supabase.ts` con sesión persistente, renovación automática y detección de sesión en la URL.
- Estado de sesión reactivo con `getSession()` y `onAuthStateChange`, disponible desde `src/main.tsx`.
- `Login.tsx` con `signInWithPassword`, mensaje de error y navegación a `/` solo cuando la sesión es válida.
- Guard de ruta: `/` requiere sesión; `/login` redirige a `/` si ya hay sesión; `/activar-cuenta` sigue pública.
- Home sin el banner «Sesión iniciada (demo)», con correo del usuario y acción de logout.
- Lectura de `public.participants` y mapeo a `Member`, con `defaultMemberId` convertido a UUID.
- Puntos e historial continúan en `localStorage` (`recompensando:participantes:v1`) y el catálogo en `src/data/family.ts`.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Escritura de puntos, asignaciones ni historial en Supabase.
- Creación de las tablas `good_actions`, `point_assignments`, `point_assignment_items`, `rewards`, `invitations` ni de las tres vistas.
- Políticas de escritura, roles de administración en la UI ni uso de `user_roles` para autorizar acciones.
- Activación de cuenta real, invitaciones ni envío de correos.
- Recuperación de contraseña ni casillero «Recordarme».
- Cambios en el esquema de la base de datos ni en migraciones ya aplicadas.

## Modelo de datos

No se crean estructuras nuevas en Supabase. Se consume la tabla existente:

```sql
select id, name, role, trait, avatar_url, participant_type,
       birth_date, relationship, email, invited_by
from public.participants;
```

Mapeo a `src/types/family.ts`:

| Columna | Campo `Member` |
|---|---|
| `id` (uuid) | `id` (string) |
| `name`, `role`, `trait` | `name`, `role`, `trait` |
| `avatar_url` | `avatar` (`''` si es nulo) |
| `participant_type` | `type` |
| `birth_date`, `relationship`, `email`, `invited_by` | campos opcionales equivalentes |

`points` e `history` no existen en la BD todavía: se conservan desde el mock y desde `localStorage`, usando el UUID como clave.

Cliente en `src/lib/supabase.ts`:

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)
```

Variables de entorno: `VITE_SUPABASE_URL=https://shdfxiuosajwsgbkypok.supabase.co` y la publishable key real en `.env`. `.env.template` solo contiene los nombres y placeholders.

## Plan de implementación

1. Instalar `@supabase/supabase-js`, crear `.env.template` y `.env` con los valores reales, y verificar `npm run build`.
2. Crear `src/lib/supabase.ts` con el cliente y las opciones de auth; verificar build.
3. Crear el estado de sesión (`src/hooks/useAuthSession.ts`) con `getSession()` y `onAuthStateChange`, y montarlo desde `src/main.tsx`; verificar build.
4. Sustituir `handleSubmit` de `Login.tsx` por `supabase.auth.signInWithPassword`, con estado de error y navegación a `/` solo tras éxito; verificar en navegador credenciales válidas e inválidas.
5. Proteger `/` en `src/router.tsx`, redirigir `/login` cuando ya hay sesión y quitar el banner demo de `Home.tsx`, mostrando correo y logout.
6. Crear `src/lib/participantRepository.ts`, pasar los participantes remotos a `useFamilyView`, cambiar `defaultMemberId` al UUID de Samuel y conservar puntos/historial en `localStorage`; verificar que asignar puntos sigue funcionando tras recargar.
7. Ejecutar `npm run lint` y `npm run build`, probar login, recarga, logout y consola en navegador, y guardar capturas, snapshots y logs en `.playwright-mcp/`.

## Criterios de aceptación

- [x] `@supabase/supabase-js` está en `package.json` y `package-lock.json`.
- [x] Existe `.env.template` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` sin valores reales.
- [x] Existe `.env` con la URL y la publishable key reales, y `git check-ignore .env` lo confirma.
- [x] No aparece ninguna clave `sb_secret_`, `service_role` ni JWT `eyJ` en archivos versionados.
- [x] `src/lib/supabase.ts` exporta el cliente con `persistSession`, `autoRefreshToken` y `detectSessionInUrl` en `true`.
- [x] La sesión se obtiene con `getSession()` y se actualiza con `onAuthStateChange`.
- [x] Con credenciales válidas, `/login` navega a `/` sin errores en consola.
- [x] Con contraseña incorrecta aparece un mensaje de error y la app permanece en `/login`.
- [x] La sesión sobrevive a una recarga de la página.
- [x] Sin sesión, `/` redirige a `/login`; con sesión, `/login` redirige a `/`.
- [x] `/activar-cuenta` sigue accesible sin sesión.
- [x] La home muestra exactamente 8 participantes leídos de `public.participants`, con sus UUID.
- [x] Ya no aparece el banner «Sesión iniciada (demo)» ni el parámetro `?login=ok`.
- [x] La home muestra el correo del usuario y permite cerrar sesión; tras logout vuelve a `/login`.
- [x] Asignar puntos sigue actualizando puntos e historial y persiste tras recargar mediante `localStorage`.
- [x] No se modificó ningún archivo de `supabase/migrations/` ni el esquema remoto.
- [x] `npm run lint` y `npm run build` terminan con código 0.
- [x] Capturas, snapshots y logs están en `.playwright-mcp/`.

## Decisiones

- **Sí:** publishable key en el cliente; RLS es la que limita el acceso.
- **Sí:** `.env` para valores reales y `.env.template` para documentar los nombres.
- **Sí:** sesión persistente en el navegador para poder probar recargas.
- **Sí:** participantes desde Supabase; puntos e historial siguen en `localStorage` hasta el siguiente spec.
- **Sí:** normalizar los IDs antiguos de `localStorage` a UUID al cargar y guardar; evita duplicados al migrar de mocks a Supabase.
- **Sí:** `defaultMemberId` migrado de `samuel` al UUID `00000000-0000-4000-8000-000000000003`.
- **No:** el ejemplo `todos` del prompt de Supabase Connect: no existe esa tabla.
- **No:** `utils/supabase.ts` ni `App.tsx`: este proyecto usa `src/lib/` y el entry es `src/main.tsx` → `src/router.tsx`.
- **No:** reinstalar las skills de Supabase; ya están en `.agents/skills/`.
- **No:** `service_role`, secret keys ni escritura en BD desde el navegador.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La key real termine en git | `.env.template` sin valores y verificación con `git check-ignore .env`. |
| La BD no tenga expuestas las tablas al Data API | Ya se verificaron los grants de `participants` y `user_roles` para `authenticated`. |
| Los UUID de BD rompan los IDs mock del frontend | `participantRepository` mapea `id` y `defaultMemberId` pasa a ser UUID. |
| Puntos perdidos al cambiar la fuente de participantes | Se conservan por UUID desde el mock y desde `localStorage`. |
| IDs de texto en `localStorage` duplican participantes | `participantStorage` mapea los IDs antiguos a UUID y deduplica por id. |
| Falta de tablas de asignaciones | La escritura sigue en `localStorage`; se documenta en el spec 10. |

## Lo que **no** está en este spec

- Persistencia de puntos ni historial en Supabase.
- Tablas de catálogo, asignaciones, recompensas ni invitaciones.
- Políticas de escritura ni autorización por rol en la UI.
- Activación, invitaciones ni recuperación de contraseña.
- Cambios en migraciones ni en el esquema de la base de datos.

Cada uno de esos puntos, si se implementa, va en su propio spec.
