# SPEC 07 — Crear la tabla participants en Supabase

> **Estado:** Implemented
> **Dependencias:** SPEC 05, SPEC 06
> **Fecha:** 2026-11-29
> **Objetivo:** Crear la primera tabla real de Recompensando en Supabase, `participants`, con su enum, índices, RLS y los ocho participantes de ejemplo.

## Por qué existe este spec

La app funciona hoy con mock en `localStorage`. Este spec materializa en Supabase la entidad central del modelo acordado y valida el flujo completo de migración desde OpenCode: quitar `read_only`, aplicar con `apply_migration`, verificar y restaurar.

## Alcance

**Incluye:**

- Tipo `participant_type` (`nuclear`, `familiar`, `amigo`).
- Tabla `participants` con `id uuid` PK, `auth_user_id uuid` nullable, `name`, `role`, `trait`, `avatar_url`, `participant_type`, `birth_date`, `relationship`, `email` unique, `invited_by` autorreferenciado y timestamps.
- Índices `participants_type_idx` y `participants_invited_by_idx`.
- RLS habilitado y política de solo lectura `leer participantes` para `authenticated`.
- Ocho filas semilla con **UUID fijos**: seis nucleares y dos invitados (Luis y Ana), con `invited_by` apuntando a esos UUID.
- Corrección del bloque de semilla en `supabase/schema.sql`: sustituir los ids de texto por los UUID fijos.
- Aplicación de la migración `create_participants_table` en el proyecto Supabase real mediante `apply_migration`, con verificación y restauración de `read_only=true`.

**Fuera de alcance (para specs futuros):**

- Las otras cinco tablas (`good_actions`, `point_assignments`, `point_assignment_items`, `rewards`, `invitations`).
- Las tres vistas (`participant_points`, `participant_history`, `participant_monthly_totals`).
- Los inserts de catálogo (`good_actions`, `rewards`) y el ejemplo de asignación de puntos del `schema.sql`.
- Autenticación real, RLS de escritura y cambios en el frontend.

## Modelo de datos

```sql
create type participant_type as enum ('nuclear', 'familiar', 'amigo');

create table participants (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (length(trim(name)) > 0),
  role text not null,
  trait text not null,
  avatar_url text,
  participant_type participant_type not null default 'nuclear',
  birth_date date,
  relationship text,
  email text unique check (email is null or email = lower(email)),
  invited_by uuid references participants(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index participants_type_idx on participants (participant_type);
create index participants_invited_by_idx on participants (invited_by);

alter table participants enable row level security;

create policy "leer participantes" on participants
  for select to authenticated using (true);
```

UUID fijos de la semilla: `...0001` Vermen, `...0002` Diana, `...0003` Samuel, `...0004` Daniel, `...0005` Marianita, `...0006` Capi, `...0007` Luis (invitado por `...0001`), `...0008` Ana (invitada por `...0002`). Prefijo completo: `00000000-0000-4000-8000-0000000000NN`.

## Plan de implementación

1. Cargar `supabase-postgres-best-practices` y confirmar con `list_tables` que `public` está vacío.
2. Quitar `&read_only=true` de `opencode.json`, recargar y confirmar que `apply_migration` está disponible.
3. Corregir en `supabase/schema.sql` los ids de texto de la semilla por los UUID fijos.
4. Aplicar la migración `create_participants_table` con el DDL y los ocho inserts.
5. Verificar con `list_tables` (verbose) y `execute_sql count(*)`, además de comprobar el enum.
6. Restaurar `read_only=true` en `opencode.json`.

## Criterios de aceptación

- [x] Existe el tipo `participant_type` con tres valores.
- [x] Existe `public.participants` con `id` uuid PK y `auth_user_id` nullable hacia `auth.users`.
- [x] Existen los índices `participants_type_idx` y `participants_invited_by_idx`.
- [x] RLS está habilitado y la política `leer participantes` permite `select` a `authenticated`.
- [x] La tabla tiene exactamente 8 filas.
- [x] Los IDs son UUID válidos y `invited_by` referencia a Vermen y Diana.
- [x] Los correos de Luis y Ana son `luis@example.com` y `ana@example.com`.
- [x] No existen otras tablas, vistas ni filas de catálogo creadas por esta spec.
- [x] `opencode.json` terminó con `read_only=true`.
- [x] `supabase/schema.sql` ya no contiene ids de texto en la semilla.

## Decisiones

- **Sí:** enum, índices y RLS desde la primera tabla.
- **Sí:** ocho participantes semilla con UUID fijos y corrección del `schema.sql`.
- **Sí:** `auth_user_id` nullable e `invited_by` autorreferenciado.
- **No:** otras tablas, vistas, catálogos, auth ni cambios en el frontend.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La migración afecta un proyecto remoto real | Verificar `public` vacío antes y aplicar una sola migración acotada. |
| El toggle de `read_only` pide reautenticación | Ejecutar `opencode mcp auth supabase` y `/reload` antes de migrar. |
| Ids de texto en la semilla actual | Sustituir por UUID fijos antes de ejecutar. |
| RLS sin política de escritura bloquea inserts | Los inserts de semilla corren con el rol de servicio del MCP. |

## Lo que **no** está en este spec

- Otras tablas, vistas, catálogos ni puntos.
- Autenticación, permisos de escritura ni conexión del frontend a Supabase.

Cada uno de esos puntos, si se implementa, va en su propio spec.
