# SPEC 10 — Esquema de puntos, catálogos y vistas en Supabase

> **Estado:** Implemented
> **Dependencias:** SPEC 06, SPEC 07, SPEC 08
> **Fecha:** 2026-11-30
> **Objetivo:** Materializar en Supabase el resto del esquema canónico —catálogos, asignaciones, recompensas, invitaciones y vistas— con RLS de lectura y escritura restringida al rol admin.

## Por qué existe este spec

Hoy solo existen `participants` y `user_roles`. La app sigue guardando puntos e historial en `localStorage`. Antes de mover esa lógica al frontend (SPEC 11) hay que crear las tablas, las vistas y las políticas que la soportan, siguiendo el diseño ya acordado en `supabase/schema.sql`.

## Alcance

**Incluye:**

- Tipo `invitation_status` con `pendiente`, `usada`, `expirada`.
- Tablas `good_actions`, `point_assignments`, `point_assignment_items`, `rewards` e `invitations` según `supabase/schema.sql`.
- Índices definidos en el esquema canónico.
- Vistas `participant_points`, `participant_history` y `participant_monthly_totals` con `security_invoker = true`.
- Datos semilla: 9 buenas acciones y 1 recompensa. Sin participantes nuevos ni asignaciones de ejemplo.
- RLS habilitado en las cinco tablas nuevas, lectura para `authenticated` en catálogos y recompensas.
- Políticas de inserción en `point_assignments` y `point_assignment_items` que exigen rol `admin` en `user_roles`.
- Grants de `select` a `authenticated` sobre tablas y vistas nuevas para el Data API.
- Una sola migración versionada en `supabase/migrations/`, aplicada en remoto y verificada.
- Actualización de `supabase/README.md` y `AGENTS.md` con el nuevo estado del esquema.

**Fuera de alcance (para specs futuros):**

- Lectura o escritura desde React; sustitución de `localStorage` (SPEC 11).
- Cambios en `participants` ni en `user_roles`.
- Canje de recompensas ni flujo real de invitaciones.
- Modificación de migraciones ya aplicadas.
- Cambios en autenticación, login ni guard de rutas.

## Modelo de datos

La fuente canónica es `supabase/schema.sql`. Esta spec la materializa con dos diferencias: las vistas usan `security_invoker = true` y no se inserta la asignación de ejemplo del esquema.

Estructuras que se crean:

- `good_actions(id text PK, label, points > 0, icon, active, created_at)`.
- `point_assignments(id uuid PK, participant_id → participants, assigned_by → participants, note, created_at)`.
- `point_assignment_items(id uuid PK, assignment_id → point_assignments ON DELETE CASCADE, action_id → good_actions ON DELETE RESTRICT, points > 0, created_at, unique(assignment_id, action_id))`.
- `rewards(id uuid PK, name, cost > 0, icon, active, created_at)`.
- `invitations(id uuid PK, code unique, participant_type check familiar|amigo, invited_by → participants, email, status, expires_at, used_at, created_at)`.
- Índices: `participants_*` ya existen; se añaden `assignments_participant_created_idx`, `assignment_items_assignment_idx`, `assignment_items_action_idx` e `invitations_status_idx`.

Política de escritura que se aplica a las dos tablas de asignación:

```sql
create policy "solo admin registra asignaciones" on point_assignments
  for insert to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );
```

`point_assignment_items` usa la misma forma con su propio nombre de política. Las vistas se crean con `with (security_invoker = true)` para que respeten RLS en lugar de eludirlo.

## Plan de implementación

1. Cargar `supabase-postgres-best-practices` y confirmar con `list_tables` / `list_migrations` que solo están `participants` y `user_roles`.
2. Crear `supabase/migrations/<timestamp>_create_points_schema.sql` con el DDL, índices, vistas, semilla, políticas y grants del modelo de datos.
3. Quitar temporalmente `read_only=true` de `opencode.json`, aplicar la migración con el mismo timestamp del archivo local y restaurar `read_only=true`.
4. Verificar en remoto tipos, tablas, columnas, índices, vistas con `security_invoker`, RLS, políticas, grants, filas semilla y que `participants` sigue con 8 filas.
5. Actualizar `supabase/README.md` y `AGENTS.md` con las tablas y vistas nuevas y la regla de escritura admin.
6. Marcar los criterios verificados, cambiar el estado del spec a `Implemented` y hacer commit en la rama `spec-10-esquema-puntos-supabase`.

## Criterios de aceptación

- [x] Existe `invitation_status` con los valores `pendiente`, `usada` y `expirada`.
- [x] Existen `good_actions`, `point_assignments`, `point_assignment_items`, `rewards` e `invitations` con las columnas y constraints del esquema canónico.
- [x] Existen los cuatro índices nuevos listados en el modelo de datos.
- [x] Existen las tres vistas con `security_invoker = true`.
- [x] `good_actions` tiene exactamente 9 filas y `rewards` exactamente 1.
- [x] `point_assignments`, `point_assignment_items` e `invitations` tienen 0 filas.
- [x] `participants` sigue con exactamente 8 filas y `user_roles` con 1.
- [x] Las cinco tablas nuevas tienen RLS habilitado.
- [x] Existen políticas `select` a `authenticated` en `good_actions` y `rewards`.
- [x] Las políticas de inserción en `point_assignments` y `point_assignment_items` exigen `admin` en `user_roles` mediante `(select auth.uid())`.
- [x] `authenticated` tiene grant de `select` sobre las tablas y vistas nuevas.
- [x] Existe una migración nueva en `supabase/migrations/` con timestamp posterior a `20261130195050` y coincide con el historial remoto.
- [x] No se modificaron `20261130040125_create_participants_table.sql` ni `20261130195050_create_user_roles.sql`.
- [x] No hay cambios en `src/` ni dependencias nuevas.
- [x] `read_only=true` quedó restaurado en `opencode.json`.
- [x] `npm run lint` y `npm run build` terminan con código 0.

## Decisiones

- **Sí:** usar `supabase/schema.sql` como fuente canónica de DDL.
- **Sí:** una sola migración para todo el resto del esquema.
- **Sí:** vistas con `security_invoker = true` (Postgres 17) para no eludir RLS.
- **Sí:** escritura solo para usuarios con rol `admin` en `user_roles`.
- **Sí:** semilla de catálogo (9 acciones y 1 recompensa) para que la app tenga datos al conectarse.
- **No:** fila de asignación de ejemplo; el historial se creará desde la app en SPEC 11.
- **No:** lectura/escritura desde React ni borrar `localStorage` en esta spec.
- **No:** tabla de canje ni flujo real de invitaciones.
- **No:** tocar migraciones ya aplicadas ni datos de `participants`.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Las vistas eludan RLS | `security_invoker = true` y grants explícitos a `authenticated`. |
| La política de inserción consulte `user_roles` con RLS | La política de `user_roles` permite a cada usuario leer solo su fila; se usa `(select auth.uid())`. |
| Tablas no expuestas al Data API | Grants explícitos de `select` a `authenticated` sobre tablas y vistas. |
| Toggle de `read_only` obliga a recargar sesión | Verificar que `apply_migration` esté disponible y restaurar la flag al terminar. |
| Diferencia entre esquema canónico y migración aplicada | Documentar en `supabase/README.md` las dos adaptaciones (security_invoker y sin asignación de ejemplo). |

## Lo que **no** está en este spec

- Conexión de la app con estas tablas.
- Sustitución de `localStorage` por puntos e historial reales.
- Canje de recompensas ni uso real del código de invitación.
- Cambios en usuarios, roles ni migraciones anteriores.

Cada uno de esos puntos, si se implementa, va en su propio spec.
