# SPEC 14 — CRUD de participantes

> **Estado:** Implemented
> **Dependencias:** SPEC 05, SPEC 07, SPEC 08, SPEC 09, SPEC 12, SPEC 13
> **Fecha:** 2026-12-02
> **Objetivo:** Permitir que el rol `admin` administre participantes desde `/participantes` con alta, edición y baja lógica en Supabase, manteniendo la grilla de la home para asignar puntos.

## Por qué existe este spec

La SPEC 12 dejó `/participantes` como pantalla «Próximamente», aunque la grilla de participantes ya existe en la home. El botón «Unirme con invitación» de esa grilla usa un código fijo y guarda en `localStorage`, así que esos participantes no pueden recibir puntos. La tabla `participants` de Supabase solo tiene política de `SELECT`: no hay forma de mantenarla desde la UI. Este spec convierte la ruta del menú en una pantalla real y le da al `admin` el CRUD de participantes, siguiendo el patrón ya probado por la SPEC 13 con `good_actions`.

## Alcance

**Incluye:**

- Migración nueva que añade `active boolean not null default true` a `participants` y crea políticas RLS de `INSERT` y `UPDATE` restringidas a usuarios con rol `admin` en `user_roles`.
- Actualización de `supabase/schema.sql` para reflejar la columna y las políticas nuevas.
- `fetchParticipants()` filtra `active = true`, de modo que la home oculta automáticamente a los participantes dados de baja.
- `fetchAllParticipants()` nueva para el listado de administración, que incluye activos e inactivos.
- Operaciones `createParticipant()`, `updateParticipant()` y `deactivateParticipant()` en `src/lib/participantRepository.ts`.
- Tipos `ParticipantInput` y `ParticipantRecord` exportados desde el repositorio.
- Diálogo `src/components/features/participants/ParticipantFormDialog.tsx` con los campos `name`, `role`, `trait`, `participantType`, `birthDate`, `relationship` y `email`.
- Validación: `name`, `role` y `participantType` obligatorios; `trait`, `birthDate`, `relationship` y `email` opcionales; `email` se normaliza a minúsculas y se valida si se proporciona; `participantType` solo puede ser `nuclear`, `familiar` o `amigo`.
- Vista `src/components/features/participants/ParticipantsPage.tsx` con listado de activos e inactivos, badge «Dada de baja», alta, edición y baja sin botón de reactivación.
- Guard `RequireAdmin` aplicado a `/participantes`, con sustitución del placeholder en `src/router.tsx`.
- Reutilización de `MemberCard` en el listado de administración; la home y su flujo de asignación de puntos siguen iguales.
- Estados de carga y error con mensaje legible y opción de reintento.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Invitaciones reales, canje de códigos ni uso de la tabla `invitations`.
- Creación de usuarios en Supabase Auth ni gestión de `user_roles`.
- Reactivación de participantes ni borrado físico de filas.
- Edición de `avatar_url` ni subida de imágenes.
- Eliminación del botón «Unirme con invitación» ni migración de los datos de `localStorage`.
- Cambios en `assign_points`, `point_assignments`, `point_assignment_items` ni en las vistas de puntos.
- Cambios en `good_actions`, en `/buenas-acciones` ni en la SPEC 13.
- Cambios en `nav-items.ts`: la etiqueta del menú ya es «Participantes».
- Modificación de migraciones ya aplicadas.

## Modelo de datos

No se crean tablas nuevas. Se añade una columna a `participants` y se reutilizan sus columnas existentes:

```ts
type ParticipantInput = {
  name: string
  role: string
  trait: string | null
  participantType: 'nuclear' | 'familiar' | 'amigo'
  birthDate: string | null
  relationship: string | null
  email: string | null
}

type ParticipantRecord = ParticipantInput & {
  id: string
  active: boolean
}
```

La migración nueva ejecuta:

```sql
alter table public.participants
  add column active boolean not null default true;
```

Las políticas de escritura comprueban el rol con el mismo patrón que `good_actions` y `point_assignments`:

```sql
exists (
  select 1 from public.user_roles
  where auth_user_id = (select auth.uid()) and role = 'admin'
)
```

No se crea política de `DELETE`: la baja es lógica con `active = false`. La política existente «leer participantes» sigue permitiendo `SELECT` a `authenticated`.

`fetchParticipants()` añade `.eq('active', true)`. `fetchAllParticipants()` consulta sin ese filtro y expone `active`. Las vistas `participant_points`, `participant_history` y `participant_monthly_totals` no cambian: el historial de un participante dado de baja permanece consultable.

## Plan de implementación

1. Cargar la skill `supabase-postgres-best-practices`, inspeccionar el esquema remoto y crear la migración con la columna `active` y las políticas `INSERT`/`UPDATE` para `admin`; actualizar `supabase/schema.sql` y verificar la migración.
2. Extender `src/lib/participantRepository.ts` con los tipos y las cuatro operaciones nuevas; añadir el filtro `active = true` a `fetchParticipants()`; verificar build.
3. Crear `ParticipantFormDialog.tsx` con validación, normalización de correo y estados de error; verificar build.
4. Crear `ParticipantsPage.tsx` con listado, alta, edición y baja lógica; verificar build.
5. Añadir `RequireAdmin` a la ruta `/participantes` en `src/router.tsx` y quitar su placeholder; verificar build.
6. Comprobar que la home oculta a los participantes inactivos sin cambios en `Home.tsx`, `ActionsPanel.tsx` ni `PointsReport.tsx`.
7. Ejecutar `npm run lint` y `npm run build`; probar en navegador el CRUD como `admin`, el redirect como `member` y la repercusión en la grilla de la home; guardar evidencia en `.playwright-mcp/`.
8. Marcar los criterios verificados, cambiar el estado a `Implemented` y hacer commit en la rama `spec-14-crud-participantes`.

## Criterios de aceptación

- [x] Existe una migración nueva con la columna `active` y políticas `INSERT` y `UPDATE` en `participants` restringidas a `admin`, y `supabase/schema.sql` las refleja.
- [x] Ninguna de las migraciones ya aplicadas fue modificada.
- [x] `fetchParticipants()` devuelve solo participantes activos y `fetchAllParticipants()` devuelve activos e inactivos con su estado.
- [x] Existen `ParticipantsPage.tsx`, `ParticipantFormDialog.tsx` y las operaciones nuevas en `participantRepository.ts` con las responsabilidades descritas.
- [x] El formulario exige `name`, `role` y `participantType`; rechaza tipos fuera de la lista y correos inválidos; normaliza el correo a minúsculas.
- [x] Un formulario válido crea un participante que persiste en Supabase y aparece en `/participantes` y en la grilla de la home.
- [x] Editar los campos persiste los cambios y se refleja en ambas grillas.
- [x] Dar de baja escribe `active = false`: la fila sigue en la BD, aparece como «Dada de baja» en `/participantes` y desaparece de la home.
- [x] No existe botón de reactivación ni de borrado físico en la UI.
- [x] Un usuario `member` que navegue a `/participantes` es redirigido a `/`.
- [x] Los errores de lectura o escritura muestran un mensaje y permiten reintentar.
- [x] La asignación de puntos, el reporte, las vistas y la RPC `assign_points` siguen funcionando igual que en la SPEC 11; el historial del participante dado de baja se conserva.
- [x] El botón «Unirme con invitación» de la home mantiene su comportamiento actual.
- [x] `npm run lint` y `npm run build` terminan con código 0.
- [x] Capturas, snapshots y logs de la verificación en navegador están en `.playwright-mcp/`.

## Decisiones

- **Sí:** ruta y CRUD en el mismo spec. La pantalla de administración no tiene sentido sin las operaciones que la alimentan.
- **Sí:** baja lógica con columna `active`. El borrado físico rompería la trazabilidad porque `point_assignments` referencia a `participants`.
- **Sí:** alta de solo la fila en Supabase. Crear usuarios de Auth o canjear invitaciones merece su propio spec.
- **Sí:** `RequireAdmin` en `/participantes`. Coherente con `/buenas-acciones` y con el menú que oculta el ítem al `member`.
- **Sí:** el botón mock «Unirme con invitación» se queda. Su sustitución depende del spec de invitaciones reales.
- **Sí:** `name`, `role` y `participantType` obligatorios. Son los mínimos para que la card sea legible; el resto puede completarse después.
- **Sí:** reutilizar `MemberCard` en el listado. Evita duplicar el diseño de la home.
- **No:** reactivación, borrado físico, edición de avatar, invitaciones, `user_roles` ni cambios en el flujo de puntos. Cada uno va en su propia spec.
- **No:** mover la grilla de la home. La home sigue siendo el lugar para asignar puntos; `/participantes` es el lugar para administrar.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| RLS deniega escrituras si el rol aún no se resolvió | `RequireAdmin` espera al rol antes de renderizar el formulario. |
| Un correo duplicado viola el `unique` de la columna | El diálogo muestra el error de Supabase y mantiene el formulario abierto para corregirlo. |
| Dar de baja oculta de la home a un participante con puntos | Decisión aceptada; las vistas de puntos e historial no se modifican. |
| El MCP remoto está en `read_only` | Desactivar solo para aplicar la migración y restaurar la configuración después. |
| `localStorage` y Supabase pueden tener participantes con el mismo nombre | Son fuentes distintas; este spec no migra ni fusiona los datos mock. |

## Lo que **no** está en este spec

- Formulario de invitaciones ni activación de cuenta real.
- Alta de usuarios en Supabase Auth ni asignación de roles.
- Reactivación de participantes dados de baja.
- Edición de avatares ni subida de archivos.
- Cambios en la asignación de puntos, el reporte ni las vistas de Supabase.
- Eliminación del botón «Unirme con invitación» ni limpieza de `localStorage`.

Cada uno de esos puntos, si se implementa, va en su propio spec.
