# Recompensando — esquema de base de datos

PostgreSQL / Supabase. Diseño normalizado (3FN), práctico y alineado con lo que hoy hace la app: participantes (familia nuclear, familiares y amigos), catálogo de buenas acciones, asignación múltiple de puntos, solicitudes de puntos con aprobación, historial, recompensas e invitaciones.

Los cambios ya aplicados están en `migrations/` y son la fuente de verdad del historial. `schema.sql` describe el estado objetivo completo (diseño) y no se ejecuta directamente. Este documento explica el diseño para compartirlo; los bloques SQL son la referencia, no una segunda fuente de verdad.

## 1. Mapa de relaciones

```mermaid
erDiagram
    participants ||--o{ point_assignments : "recibe puntos"
    participants ||--o{ participants : "invita (invited_by)"
    participants ||--o{ invitations : "emite"
    point_assignments ||--|{ point_assignment_items : "contiene"
    good_actions ||--o{ point_assignment_items : "aparece en"
    participants ||--o{ point_requests : "solicita / recibe"
    point_requests ||--|{ point_request_items : "contiene"
    good_actions ||--o{ point_request_items : "aparece en"
```

| Relación | Cardinalidad | Tabla que la resuelve |
|---|---|---|
| Participante → asignaciones | 1:N | `point_assignments.participant_id` |
| Asignación → acciones marcadas | 1:N | `point_assignment_items.assignment_id` |
| Acción → items de asignación | 1:N | `point_assignment_items.action_id` |
| Participante ↔ buena acción | N:M | `point_assignments` + `point_assignment_items` |
| Participante → solicitudes | 1:N | `point_requests.participant_id` |
| Solicitud → acciones pedidas | 1:N | `point_request_items.request_id` |
| Participante → invitador | 1:N (autorreferencia) | `participants.invited_by` |
| Participante → invitaciones | 1:N | `invitations.invited_by` |

Una asignación equivale a un clic en «Asignar puntos»: puede contener varias acciones distintas, pero cada acción aparece una sola vez por asignación (`unique (assignment_id, action_id)`).

Una solicitud es una propuesta de un `member` para su propio perfil. Tiene estados `pending`, `approved` y `rejected`; solo al aprobarla se crea la asignación real. Cada acción solicitada guarda además su propio estado (`pending`, `approved` o `rejected`), de modo que una solicitud puede aprobar solo un subconjunto. Los puntos de las acciones pendientes o rechazadas no suman.

## 2. Convenciones

- Identificadores `uuid`, excepto `good_actions.id` que es un slug textual (`bed`, `dishes`) para conservar las claves actuales del catálogo.
- Nombres en `snake_case`; tipos en `camelCase` solo en el código TypeScript.
- Los puntos **no se guardan** en `participants`: se derivan de `point_assignment_items` mediante vistas. Así no hay dos fuentes de verdad.
- `points` en cada item es una **foto histórica** del valor de la acción al momento de asignarla. Si el catálogo cambia mañana, el historial no se reescribe.
- `avatar_url` nulo = la interfaz muestra las iniciales (comportamiento actual).

## 3. Esquema SQL

### 3.1 Tipos

```sql
create type participant_type as enum ('nuclear', 'familiar', 'amigo');
create type invitation_status as enum ('pendiente', 'usada', 'expirada');
```

### 3.2 Participantes

```sql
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

comment on column participants.role is 'Etiqueta visible: Papá, Hija, Familiar, Amigo...';
comment on column participants.trait is 'Frase del perfil: Corazón del hogar, Líder del hogar...';
comment on column participants.relationship is 'Vínculo en texto libre: Primo, Amiga del cole...';
```

`auth_user_id` es nullable para los participantes de demostración que hoy viven solo en `localStorage`.

### 3.3 Catálogo de buenas acciones

```sql
create table good_actions (
  id text primary key,
  label text not null,
  points integer not null check (points > 0),
  icon text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
```

### 3.4 Asignación de puntos (una selección múltiple = una fila)

```sql
create table point_assignments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  assigned_by uuid references participants(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table point_assignment_items (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references point_assignments(id) on delete cascade,
  action_id text not null references good_actions(id) on delete restrict,
  points integer not null check (points > 0),
  created_at timestamptz not null default now(),
  constraint una_accion_por_asignacion unique (assignment_id, action_id)
);
```

### 3.4.1 Solicitudes de puntos

```sql
create type point_request_status as enum ('pending', 'approved', 'rejected');
create type point_request_item_status as enum ('pending', 'approved', 'rejected');

create table point_requests (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  requested_by uuid references participants(id) on delete set null,
  status point_request_status not null default 'pending',
  note text,
  reviewed_by uuid references participants(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);

create table point_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references point_requests(id) on delete cascade,
  action_id text not null references good_actions(id) on delete restrict,
  points integer not null check (points > 0),
  status point_request_item_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint una_accion_por_solicitud unique (request_id, action_id)
);
```

`participant_id` es el perfil que recibiría los puntos; `requested_by` es quien los solicita. En el flujo actual coinciden: un `member` solo puede solicitar para su propio perfil vinculado. `points` guarda la foto del valor de la acción al momento de solicitar. La vista `point_request_details` devuelve la solicitud con sus items en `jsonb` (incluidos `itemId` y `status`) y el total aprobado en `approved_points`, para que la interfaz la consuma en una sola consulta.

### 3.5 Recompensas

```sql
create table rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cost integer not null check (cost > 0),
  icon text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
```

Hoy hay una sola recompensa de ejemplo. El canje no está implementado; cuando se haga, se añadirá `reward_redemptions` apuntando a `rewards` y `participants`.

### 3.6 Invitaciones

```sql
create table invitations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  participant_type participant_type not null
    check (participant_type in ('familiar', 'amigo')),
  invited_by uuid not null references participants(id) on delete cascade,
  email text,
  status invitation_status not null default 'pendiente',
  expires_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
```

Sustituye al código mock `7K4P9` cuando se conecte Supabase. El alta de familiares y amigos ya usa ese código en la interfaz.

### 3.7 Índices

```sql
create index participants_type_idx on participants (participant_type);
create index participants_invited_by_idx on participants (invited_by);
create index assignments_participant_created_idx
  on point_assignments (participant_id, created_at desc);
create index assignment_items_assignment_idx on point_assignment_items (assignment_id);
create index assignment_items_action_idx on point_assignment_items (action_id);
create index invitations_status_idx on invitations (status);
create index point_requests_participant_created_idx
  on point_requests (participant_id, created_at desc);
create index point_requests_status_created_idx
  on point_requests (status, created_at desc);
create index point_requests_requested_by_idx on point_requests (requested_by);
create index point_requests_reviewed_by_idx on point_requests (reviewed_by);
create index point_request_items_request_idx on point_request_items (request_id);
create index point_request_items_action_idx on point_request_items (action_id);
```

Los `unique` de `email` y `code` ya crean sus propios índices.

### 3.8 Vistas (lo que consume la interfaz)

```sql
create view participant_points as
select p.id as participant_id,
       coalesce(sum(i.points), 0)::integer as total_points,
       count(distinct a.id)::integer as assignment_count
from participants p
left join point_assignments a on a.participant_id = p.id
left join point_assignment_items i on i.assignment_id = a.id
group by p.id;

create view participant_history as
select a.participant_id,
       a.id as assignment_id,
       g.label as action,
       g.icon,
       i.points,
       i.created_at::date as date
from point_assignment_items i
join point_assignments a on a.id = i.assignment_id
join good_actions g on g.id = i.action_id;

create view participant_monthly_totals as
select participant_id,
       date_trunc('month', date)::date as month,
       sum(points)::integer as total_points
from participant_history
group by participant_id, date_trunc('month', date);

create view point_request_details with (security_invoker = true) as
select requests.id,
       requests.participant_id,
       target.name as participant_name,
       requests.requested_by,
       requester.name as requested_by_name,
       requests.status,
       requests.note,
       requests.reviewed_by,
       reviewer.name as reviewed_by_name,
       requests.reviewed_at,
       requests.review_note,
       requests.created_at,
       coalesce(sum(items.points), 0)::integer as total_points,
       coalesce(
         jsonb_agg(
           jsonb_build_object(
             'actionId', actions.id,
             'label', actions.label,
             'icon', actions.icon,
             'points', items.points
           )
           order by actions.label
         ) filter (where items.id is not null),
         '[]'::jsonb
       ) as items
from point_requests as requests
join participants as target on target.id = requests.participant_id
left join participants as requester on requester.id = requests.requested_by
left join participants as reviewer on reviewer.id = requests.reviewed_by
left join point_request_items as items on items.request_id = requests.id
left join good_actions as actions on actions.id = items.action_id
group by requests.id, target.name, requester.name, reviewer.name;
```

Correspondencia con la UI:

| Pantalla | Origen de datos |
|---|---|
| Grilla de participantes | `participants` + `participant_points` |
| «Mis Puntos» / «Puntos actuales» | `participant_points.total_points` |
| «Total del mes» | `participant_monthly_totals` |
| «Historial de puntos» | `participant_history` |
| Panel «Agregar Puntos» | `good_actions` + alta en `point_assignments`/`items` |
| «Próxima recompensa» | `rewards` |
| «Mis solicitudes» | `point_request_details` |
| Pantalla «Solicitudes» (admin) | `point_request_details` + RPC de revisión |

### 3.9 Datos semilla

```sql
insert into good_actions (id, label, points, icon) values
  ('bed',      'Tendió su cama',                     30, 'BedDouble'),
  ('laundry',  'Ayudó con la lavadora',              40, 'WashingMachine'),
  ('dishes',   'Lavó los platos después de la cena', 50, 'Utensils'),
  ('sweep',    'Barrió o aseó un espacio',           40, 'Paintbrush'),
  ('trash',    'Sacó la basura',                     30, 'Trash2'),
  ('homework', 'Realizó sus tareas a tiempo',       100, 'BookOpen'),
  ('plants',   'Cuidó las plantas',                  30, 'Sprout'),
  ('family',   'Ayudó a un familiar',                50, 'Users'),
  ('respect',  'Mostró respeto y buena actitud',    50, 'Heart');

insert into rewards (name, cost, icon)
values ('Tiempo extra de videojuegos', 1000, 'Gamepad2');

insert into participants (id, name, role, trait, participant_type, avatar_url) values
  ('vermen',    'Vermen',    'Papá',                  'Líder del hogar',       'nuclear', '/photos/vermen.png'),
  ('diana',     'Diana',     'Mamá',                  'Corazón del hogar',     'nuclear', '/photos/diana.png'),
  ('samuel',    'Samuel',    'Hijo mayor',            'Disciplina y esfuerzo', 'nuclear', '/photos/samuel.png'),
  ('daniel',    'Daniel',    'Hijo',                  'Constancia y ayuda',    'nuclear', '/photos/daniel.png'),
  ('marianita', 'Marianita', 'Hija',                  'Orden y colaboración',  'nuclear', '/photos/mariana.png'),
  ('capi',      'Capi',      'Perrito de la familia', 'Alegría y compañía',    'nuclear', '/photos/capi.png');

insert into participants (id, name, role, trait, participant_type, birth_date, relationship, email, invited_by) values
  ('primo-luis', 'Luis', 'Familiar', 'Siempre ayuda sin que se lo pidan', 'familiar', '2001-05-14', 'Primo',        'luis@example.com', 'vermen'),
  ('amiga-ana',  'Ana',  'Amigo',   'Alegría compartida',                'amigo',    '1999-09-02', 'Amiga del cole', 'ana@example.com',  'diana');
```

Los puntos iniciales de demostración (1250, 1180, etc.) y el historial de ejemplo se cargan como filas reales de `point_assignments` + `point_assignment_items` en la migración. No se guardan como columnas sueltas.

Ejemplo de una asignación múltiple:

```sql
with nueva_asignacion as (
  insert into point_assignments (participant_id)
  values ('marianita')
  returning id
)
insert into point_assignment_items (assignment_id, action_id, points)
select id, action_id, points
from nueva_asignacion,
     (values ('bed', 30), ('dishes', 50)) as seleccion(action_id, points);
```

### 3.10 Seguridad (RLS)

```sql
alter table participants enable row level security;
alter table good_actions enable row level security;
alter table point_assignments enable row level security;
alter table point_assignment_items enable row level security;
alter table rewards enable row level security;
alter table invitations enable row level security;

create policy "leer participantes" on participants
  for select to authenticated using (true);

create policy "leer catálogos" on good_actions
  for select to authenticated using (true);

create policy "leer recompensas" on rewards
  for select to authenticated using (true);

create policy "solo admin registra asignaciones" on point_assignments
  for insert to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );

create policy "solo admin registra items" on point_assignment_items
  for insert to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_roles.auth_user_id = (select auth.uid())
        and user_roles.role = 'admin'
    )
  );
```

Las escrituras en catálogos, participantes e invitaciones siguen restringidas al rol de servicio. Las asignaciones se escriben desde la app solo con rol `admin` y, en la práctica, a través de la RPC `assign_points`.

`point_requests` y `point_request_items` solo tienen políticas de lectura: cada cuenta ve sus propias solicitudes y los administradores ven todas. No hay `INSERT` ni `UPDATE` directos; las altas y la revisión pasan por RPC `security definer`.

### 3.11 Escritura de puntos (RPC)

```sql
assign_points(p_participant_id uuid, p_action_ids text[], p_note text default null) returns uuid
```

- `security definer` con `search_path = public`; valida dentro de la función que `(select auth.uid())` tenga rol `admin` en `user_roles`.
- Rechaza un array vacío, acciones repetidas, participantes inexistentes y acciones inexistentes o inactivas.
- Inserta una fila en `point_assignments` y una por acción en `point_assignment_items` en una sola transacción; devuelve el `id` de la asignación.
- `assigned_by` se toma de `participants.auth_user_id = auth.uid()` y queda `NULL` si el usuario no es participante.
- `execute` está revocado a `public` y `anon`, y otorgado solo a `authenticated`.
- El cliente la invoca desde `src/lib/pointsRepository.ts` con `supabase.rpc('assign_points', ...)`.

Solicitudes:

```sql
request_points(p_action_ids text[], p_note text default null) returns uuid
review_point_request(p_request_id uuid, p_approved_item_ids uuid[], p_review_note text default null) returns uuid
```

- `request_points` resuelve el participante propio desde `participants.auth_user_id = auth.uid()` y exige que esté activo. Valida acciones activas, evita repetidas e inserta solicitud + items.
- `review_point_request` exige rol `admin`, bloquea la solicitud con `for update` y solo acepta solicitudes `pending`. Recibe los IDs de las acciones aprobadas (array vacío = rechazo total), valida que pertenezcan a la solicitud, marca cada item como `approved` o `rejected` e inserta `point_assignments` + `point_assignment_items` solo con las aprobadas, usando el valor histórico. Devuelve el `id` de la asignación o `NULL` si no se aprobó ninguna.
- Ambas RPC revocan `execute` a `public` y `anon`; el cliente las invoca desde `src/lib/pointRequestRepository.ts`.

## 4. Tercera forma normal

- **1FN:** sin listas ni arreglos en columnas. El historial, que hoy es `history: PointsEntry[]` en TypeScript, son filas en `point_assignment_items`.
- **2FN:** las claves son simples (`uuid` o slug) y cada columna depende de toda la clave.
- **3FN:** no hay dependencias transitivas. `label`, `icon` y `points` del catálogo viven una sola vez en `good_actions`; los totales se calculan en vistas en lugar de duplicarse en columnas.
- `points` en `point_assignment_items` no rompe la 3FN: es el valor otorgado en ese evento, un dato histórico distinto del valor vigente del catálogo.

## 5. Correspondencia con el código actual

| Código | Base de datos |
|---|---|
| `Member` (`src/types/family.ts`) | `participants` + `participant_points` + `participant_history` |
| `GoodAction` | `good_actions` |
| `Reward` | `rewards` |
| `PointsEntry` | vista `participant_history` |
| `invitationCode` (`7K4P9`) | `invitations` |
| `recompensando:participantes:v1` (localStorage) | solo participantes agregados con código mock; sin puntos ni historial |
| Selección múltiple del panel | RPC `assign_points` → `point_assignments` + `point_assignment_items` |
| `PointRequest` (`src/lib/pointRequestRepository.ts`) | vista `point_request_details` |
| Panel de solicitudes | RPC `request_points` / `review_point_request` |

## 6. Decisiones y alcance

- **Sí:** una tabla de participantes con `participant_type`; no dos tablas separadas para familia y amigos.
- **Sí:** M:N entre participantes y buenas acciones resuelta con una tabla de unión con atributos.
- **Sí:** totales calculados, nunca duplicados.
- **No:** tabla de canje de recompensas todavía (no está implementado en la app).
- **No:** grafo de parentesco entre participantes; el texto `relationship` cubre lo que hoy se muestra.
- **No:** columna `points` en `participants`; sería una segunda fuente de verdad.

## 7. Migraciones versionadas

- `migrations/20261130040125_create_participants_table.sql` reproduce la migración ya aplicada en el proyecto remoto (SPEC 07): enum, tabla, índices, RLS, política de lectura y ocho participantes semilla.
- `migrations/20261130195050_create_user_roles.sql` añade `app_role`, `user_roles` y la política de lectura del propio rol (SPEC 08).
- `migrations/20261130231034_create_points_schema.sql` añade `invitation_status`, las cinco tablas restantes, índices, tres vistas, catálogo semilla, grants y RLS con escritura solo para `admin` (SPEC 10).
- `migrations/20261201043721_create_assign_points_rpc.sql` añade la función `assign_points` con sus validaciones, `revoke` a `public`/`anon` y `grant execute` a `authenticated` (SPEC 11).
- `migrations/20261204204651_partial_point_request_approval.sql` añade `point_request_item_status`, el estado por acción, `approved_points` en `point_request_details` y la nueva firma de `review_point_request` para aprobar subconjuntos (SPEC 20).
- El remoto también registró dos migraciones temporales (`create_policias_test_table` y `drop_policias_test_table`), ya revertidas; no se versionan porque no dejan estado en la BD.
- `config.toml` fija `project_id` y la versión mayor de Postgres (17, verificada con `show server_version`).

Tres adaptaciones respecto a `schema.sql`: las vistas usan `security_invoker = true` para no eludir RLS, no se insertó la asignación de ejemplo (el historial se crea desde la app) y las políticas de inserción exigen rol `admin` en lugar de `with check (true)`. Las tablas de asignación tienen política de `select` para que esas vistas devuelvan datos al usuario autenticado.

Flujo local (requiere Docker; CLI verificado en v3.4.0 vía `npx supabase@latest`, no instalada globalmente):

```bash
npx supabase start          # stack local
npx supabase migration up   # aplica migrations/ pendientes
npx supabase db reset       # reconstruye la BD local desde cero
```

El CLI v3 apunta a la BD local por defecto; para hosted se requiere `--remote` y confirmación (`--yes`). Para cambiar el proyecto remoto desde este repo se usa el MCP alternando `read_only` en `opencode.json` y restaurándolo al terminar. Nunca guardar contraseñas ni `service_role` en el repo.

**Rollback:** no editar ni borrar una migración aplicada. Crear una nueva con un timestamp posterior que compense el cambio (por ejemplo, `drop policy`, `drop table participants`, `drop type participant_type`) y aplicarla por el mismo canal. Así el historial sigue siendo auditable y se puede volver al estado anterior. El CLI v3 también ofrece `npx supabase migration down --last 1` (local por defecto, `--remote` para hosted) para resetear a una versión anterior; usarlo con cuidado porque altera el historial aplicado.

**Desviación conocida:** la fila semilla aplicada usa `Vermen Rainer`; `schema.sql` y el mock de `src/data/family.ts` usan `Vermen`. Se alineará cuando el frontend migre a Supabase.
