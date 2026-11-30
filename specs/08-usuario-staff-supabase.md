# SPEC 08 — Usuario staff y rol de administrador en Supabase

> **Estado:** Implemented
> **Dependencias:** SPEC 07
> **Fecha:** 2026-11-30
> **Objetivo:** Modelar al usuario staff de Recompensando como un usuario de Supabase Auth vinculado al participante Vermen, con su rol guardado en una tabla `user_roles` y lectura restringida por RLS.

## Por qué existe este spec

El sistema no tiene hoy ningún usuario de acceso: solo participantes en `localStorage` y una tabla `participants` en Supabase. Para la futura autenticación y logeo se necesita distinguir la identidad de acceso (`auth.users`) del perfil de familia (`participants`) y saber quién tiene permisos de administración, sin convertir al staff en una fila más de la grilla.

## Alcance

**Incluye:**

- Un usuario real en Supabase Auth, creado desde el Dashboard, con email `vermenrainer@gmail.com` y contraseña elegida por el usuario.
- Vinculación de ese usuario al participante Vermen (`00000000-0000-4000-8000-000000000001`) mediante `participants.auth_user_id`.
- Tabla `user_roles` con clave primaria `auth_user_id` hacia `auth.users` y rol `admin` o `member`.
- Una fila de rol `admin` para el usuario staff.
- RLS habilitado en `user_roles` con política de lectura del propio rol para `authenticated`.
- Migración nueva versionada en `supabase/migrations/`, sin modificar la migración ya aplicada.
- Verificación en el proyecto remoto y restauración de `read_only=true` en `opencode.json`.

**Fuera de alcance (para specs futuros):**

- Pantalla de login, formularios, sesión ni cookies en el frontend.
- Políticas de escritura para el admin (inserción de asignaciones, edición de participantes).
- Creación de usuarios desde código con `service_role`.
- Cambios en la interfaz ni conexión del frontend con Supabase.
- Otras tablas del esquema (`good_actions`, `point_assignments`, etc.) ni las tres vistas.

## Modelo de datos

```sql
create type app_role as enum ('admin', 'member');

create table user_roles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'member',
  created_at timestamptz not null default now()
);

alter table user_roles enable row level security;

create policy "leer propio rol" on user_roles
  for select to authenticated
  using ((select auth.uid()) = auth_user_id);
```

Vinculación del participante, con el UUID real del usuario creado en Auth:

```sql
update participants
set auth_user_id = '<uuid-del-usuario-auth>'
where id = '00000000-0000-4000-8000-000000000001';
```

`participants.role` sigue siendo la etiqueta visible (`Papá`, `Mamá`) y no interviene en autorización. `participants.auth_user_id` ya existe desde SPEC 07 y es la única unión entre perfil e identidad de acceso.

## Plan de implementación

1. Crear en Supabase Auth, desde el Dashboard, el usuario staff con email `vermenrainer@gmail.com` y una contraseña elegida por el usuario; obtener su UUID. Verificar con `select id, email from auth.users where email = 'vermenrainer@gmail.com'`. La contraseña no se escribe en el repo.
2. Obtener el timestamp actual y crear `supabase/migrations/<timestamp>_create_user_roles.sql` con el DDL y el `update` del modelo de datos, usando el UUID real.
3. Quitar temporalmente `&read_only=true` de `opencode.json`, recargar la sesión y aplicar la migración con el mismo nombre/timestamp del archivo local para que historial y repo coincidan.
4. Verificar en remoto: estructura de `user_roles`, RLS, política, fila de rol `admin`, vínculo de Vermen y que los otros siete participantes siguen con `auth_user_id` nulo.
5. Restaurar `read_only=true` en `opencode.json` y confirmar que la migración anterior no fue modificada.

## Criterios de aceptación

- [x] Existe un usuario en `auth.users` con email `vermenrainer@gmail.com`.
- [x] Existe el tipo `app_role` con los valores `admin` y `member`.
- [x] Existe `public.user_roles` con `auth_user_id` uuid PK hacia `auth.users` y `role` no nulo.
- [x] RLS está habilitado en `user_roles` y la política `leer propio rol` permite `select` a `authenticated` solo para el propio `auth.uid()`.
- [x] `user_roles` tiene exactamente una fila, con rol `admin`, para el usuario staff.
- [x] El participante `...0001` tiene `auth_user_id` igual al UUID del usuario staff.
- [x] Los otros siete participantes conservan `auth_user_id` nulo y la tabla sigue con exactamente 8 filas.
- [x] No se creó ningún participante nuevo ni otra tabla o vista.
- [x] Existe una migración nueva en `supabase/migrations/` con timestamp posterior a `20261130040125`.
- [x] `supabase/migrations/20261130040125_create_participants_table.sql` no fue modificada.
- [x] `opencode.json` terminó con `read_only=true`.
- [x] No hay cambios en `src/` ni dependencias nuevas.

## Decisiones

- **Sí:** `auth.users` como tabla de usuarios; Supabase Auth gestiona credenciales y sesiones.
- **Sí:** `user_roles` separada de `participants` para no mezclar autorización con perfil.
- **Sí:** Vermen como primer admin, vinculado por `auth_user_id`, con email `vermenrainer@gmail.com`.
- **No:** guardar la contraseña en el repo; se elige al crear el usuario y vive solo en Supabase Auth y en el gestor de contraseñas del usuario.
- **Sí:** `on delete cascade` en `user_roles` y `on delete set null` ya existente en `participants.auth_user_id`.
- **Sí:** `(select auth.uid())` en la política para evitar reevaluación por fila.
- **No:** una fila «Staff» en `participants`; ensuciaría la grilla y mezclaría identidad con perfil.
- **No:** `participants.role` como rol de autorización; es una etiqueta visual.
- **No:** `user_metadata` ni `service_role` en el frontend para decidir permisos.
- **No:** login, escritura admin ni conexión del frontend; van en specs propios.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El MCP actual es de solo lectura y no tiene herramientas de Auth | El usuario crea el usuario en el Dashboard; el agente solo consulta y aplica DDL con `read_only` temporal. |
| Escritura directa en `auth.users` bloqueada por Supabase | No se intenta: el usuario se crea por Auth Admin/Dashboard y solo se referencia su UUID. |
| Eliminar el usuario de Auth deja el perfil sin vínculo | `participants.auth_user_id` ya es `on delete set null`; el rol se va con `cascade`. |
| Confundir `participants.role` con un rol de acceso | Documentado en el README y en este spec; la autorización solo usa `user_roles`. |

## Lo que **no** está en este spec

- Autenticación en el frontend, login ni logout.
- Permisos de escritura ni RLS completo para asignaciones.
- Usuarios adicionales ni perfiles nuevos.
- Conexión de la app con Supabase.

Cada uno de esos puntos, si se implementa, va en su propio spec.
