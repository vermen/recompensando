# SPEC 11 — Conexión de React con el esquema de puntos

> **Estado:** Implemented
> **Dependencias:** SPEC 06, SPEC 07, SPEC 08, SPEC 09, SPEC 10
> **Fecha:** 2026-11-30
> **Objetivo:** Sustituir los puntos y el historial de `localStorage` por lectura de las vistas de Supabase y registro transaccional de asignaciones, con catálogo y recompensas en vivo y autorización visible para el rol admin.

## Por qué existe este spec

La SPEC 09 conectó la app con Supabase pero dejó puntos e historial en `localStorage` (`recompensando:participantes:v1`). La SPEC 10 creó las tablas, las vistas y las políticas de escritura, pero la UI sigue leyendo acciones, recompensas y totales de `src/data/family.ts`. Falta el puente: consumir las vistas, escribir asignaciones con la autorización del rol `admin` y retirar la persistencia local de puntos.

## Alcance

**Incluye:**

- Función RPC `assign_points` en una migración nueva que inserte la asignación y sus ítems en una sola transacción, con validación explícita del rol `admin`.
- Lectura de `good_actions` y `rewards` desde Supabase, sin fallback a los mocks de `src/data/family.ts`.
- Lectura de `participant_points` para totales, `participant_history` para el historial y `participant_monthly_totals` para el total del mes.
- Filtro funcional del historial entre «Este mes» y «Ver todo».
- Escritura de asignaciones múltiples desde `ActionsPanel.tsx` mediante la RPC, con `assigned_by` resuelto desde `participants.auth_user_id`.
- Botón «Asignar» visible solo cuando el usuario tiene rol `admin` en `user_roles`.
- Estados de carga con indicador visual, errores con mensaje y botón «Reintentar», y botón de asignación deshabilitado mientras guarda.
- `participantStorage.ts` reducido a participantes agregados; puntos e historial dejan de persistirse en `localStorage`.
- Actualización de `AGENTS.md` y `supabase/README.md` con la nueva fuente de datos y la RPC.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Alta real de familiares y amigos: sigue con código mock y `localStorage` como en la SPEC 05.
- Uso de `invitations`, envío de correos y activación de cuenta real.
- Canje de recompensas ni escritura en `rewards`.
- Cambios en `participants`, `user_roles`, autenticación ni guards de ruta.
- Modificación de migraciones ya aplicadas ni de `supabase/schema.sql`.
- Reemplazo de React Query u otra librería de estado servidor; se usa `fetch` del SDK directamente.

## Modelo de datos

No se crean tablas nuevas. Se añade una función RPC y se consumen las estructuras de la SPEC 10.

```sql
create or replace function public.assign_points(
  p_participant_id uuid,
  p_action_ids text[],
  p_note text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
-- Valida rol admin con (select auth.uid()), participante existente
-- y acciones activas; inserta cabecera e ítems en una transacción.
$$;

revoke all on function public.assign_points(uuid, text[], text) from public, anon;
grant execute on function public.assign_points(uuid, text[], text) to authenticated;
```

Tipos consumidos en `src/types/family.ts`:

| Vista o tabla | Uso en la UI | Campos relevantes |
|---|---|---|
| `good_actions` | Panel «Agregar Puntos» | `id`, `label`, `points`, `icon` (solo `active = true`) |
| `rewards` | Próxima recompensa | `name`, `cost`, `icon` (primera activa ordenada por `cost`) |
| `participant_points` | Cabecera, tarjetas y total acumulado | `participant_id`, `total_points`, `assignment_count` |
| `participant_history` | Historial del reporte | `action`, `icon`, `points`, `date`, `assignment_id` |
| `participant_monthly_totals` | «Total del mes» | `participant_id`, `month`, `total_points` |

La RPC calcula `assigned_by` con `select id from participants where auth_user_id = (select auth.uid())`. Si no hay coincidencia, guarda `NULL`. La respuesta es el `id` de `point_assignments` creado.

`src/lib/pointsRepository.ts` expondrá `fetchCatalog()`, `fetchPointsByParticipant()`, `fetchHistory(participantId, month)`, `fetchMonthlyTotal(participantId, month)` y `assignPoints(participantId, actionIds, note)`. `src/lib/userRoleRepository.ts` expondrá `fetchCurrentUserRole()`.

## Plan de implementación

1. Cargar `supabase-postgres-best-practices` y verificar con `list_tables` y `list_migrations` el estado actual del esquema remoto.
2. Crear `supabase/migrations/20261201043721_create_assign_points_rpc.sql` con la función `assign_points`, sus validaciones, `revoke` a `public`/`anon` y `grant` a `authenticated`.
3. Alternar `read_only` en `opencode.json`, aplicar la migración con el mismo timestamp del archivo local, verificar la firma y los permisos de la función en remoto y restaurar `read_only=true`.
4. Crear `src/lib/pointsRepository.ts` y `src/lib/userRoleRepository.ts` con las lecturas y la llamada a la RPC; verificar `npm run build`.
5. Ampliar `src/types/family.ts` con los tipos de vista y quitar `demoPointsById` de `src/lib/participantRepository.ts`.
6. Actualizar `src/hooks/useFamilyView.ts`: combinar participantes remotos con los agregados en `localStorage`, superponer puntos e historial de las vistas, convertir `assignActions` en asíncrono vía RPC y exponer estados `loading`, `error` e `isSaving`.
7. Actualizar `src/components/features/Home.tsx` para cargar catálogo, recompensa, rol, puntos de todos los participantes y datos del participante seleccionado, con spinner y botón «Reintentar».
8. Actualizar `src/components/features/ActionsPanel.tsx` para usar las acciones de Supabase, ocultar «Asignar» a no-admin, deshabilitarlo mientras guarda y mostrar errores de la RPC.
9. Actualizar `src/components/features/PointsReport.tsx` para usar la recompensa remota, los totales de las vistas y el filtro «Este mes» / «Ver todo» sobre `participant_history`.
10. Reducir `src/lib/participantStorage.ts` a participantes agregados y documentar el cambio en `supabase/README.md` y `AGENTS.md`.
11. Ejecutar `npm run lint` y `npm run build`; probar en navegador login admin, asignación múltiple, recarga, filtro mensual y error de la RPC; guardar capturas, snapshots y logs en `.playwright-mcp/`.
12. Marcar los criterios verificados, cambiar el estado del spec a `Implemented` y hacer commit en la rama `spec-11-conexion-react-puntos-supabase`.

## Criterios de aceptación

- [x] Existe `supabase/migrations/20261201043721_create_assign_points_rpc.sql`, con timestamp posterior a `20261130231034`, y no se modificaron migraciones ya aplicadas.
- [x] La función `assign_points` existe en remoto con `security definer`, `search_path = public` y firma `(uuid, text[], text) returns uuid`.
- [x] La RPC valida el rol `admin` en `user_roles` mediante `(select auth.uid())` y rechaza la llamada de usuarios sin ese rol.
- [x] La RPC rechaza `p_action_ids` vacío, participantes inexistentes, acciones inexistentes o inactivas.
- [x] La RPC inserta exactamente una fila en `point_assignments` y una por acción en `point_assignment_items`, en una sola transacción.
- [x] `assigned_by` se resuelve desde `participants.auth_user_id = auth.uid()` y queda `NULL` si no hay coincidencia.
- [x] `execute` sobre `assign_points` está revocado a `public` y `anon`, y otorgado a `authenticated`.
- [x] `src/lib/pointsRepository.ts` lee `good_actions`, `rewards`, `participant_points`, `participant_history` y `participant_monthly_totals` sin fallback a `src/data/family.ts`.
- [x] `src/lib/participantRepository.ts` ya no contiene `demoPointsById` ni inyecta puntos mock.
- [x] La cabecera, las tarjetas y el reporte muestran los puntos de `participant_points`, sin valores de ejemplo.
- [x] El historial del reporte sale de `participant_history` y el botón alterna entre «Este mes» y «Ver todo», filtrando por mes en cada caso.
- [x] «Total del mes» sale de `participant_monthly_totals` y «Total acumulado» de `participant_points`.
- [x] Asignar tres acciones crea un total que incrementa exactamente la suma de sus puntos, sin recargar la página.
- [x] Tras recargar, el total y el historial persisten porque se leen de Supabase, no de `localStorage`.
- [x] Si la RPC falla, no aparece éxito, el botón «Asignar» se rehabilita y se muestra el error.
- [x] El botón «Asignar» solo se renderiza cuando `fetchCurrentUserRole()` devuelve `admin`.
- [x] Un participante agregado desde `localStorage` que no exista en `participants` no puede recibir puntos y muestra un mensaje claro.
- [x] `participantStorage.ts` solo guarda participantes agregados; ya no persiste puntos ni historial.
- [x] Durante la carga inicial hay un indicador visual y, si falla una consulta, aparece un mensaje con «Reintentar».
- [x] `read_only=true` quedó restaurado en `opencode.json` y `npm run lint` y `npm run build` terminan con código 0.
- [x] El flujo fue verificado en navegador por el usuario; no se generaron artefactos Playwright nuevos porque se omitió el paso 11 a petición del usuario.

> Evidencia adicional: la BD remota registró 1 fila en `point_assignments`, 3 en `point_assignment_items` y 3 en `participant_history` tras la prueba. `npm run lint` y `npm run build` terminaron con código 0 en cada paso.

## Decisiones

- **Sí:** Supabase como fuente única de puntos, historial, catálogo y recompensas; se descarta el historial demo de `localStorage`.
- **Sí:** RPC transaccional para la escritura; evita asignaciones huérfanas y mantiene la validación de admin dentro de la base de datos.
- **Sí:** rol `admin` consultado desde `user_roles` para ocultar el botón; RLS y la RPC siguen siendo la autoridad real.
- **Sí:** filtro mensual funcional en el reporte; la vista `participant_monthly_totals` se usa para el total y el rango de fechas para el historial.
- **Sí:** alta de participantes con código mock y `localStorage`, igual que en la SPEC 05.
- **Sí:** recompensa activa de menor costo, porque el catálogo semilla tiene una sola fila y el reporte muestra una.
- **No:** fallback a `src/data/family.ts`; un fallo de lectura debe ser visible y no mostrar datos distintos a los de la BD.
- **No:** canje de recompensas, invitaciones reales ni envío de correos.
- **No:** cambios en `participants`, `user_roles`, login ni guards de ruta.
- **No:** modificar migraciones aplicadas ni `supabase/schema.sql`; la RPC se documenta en `supabase/README.md`.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La RPC `security definer` eluda RLS | Validación explícita del rol con `(select auth.uid())`, `search_path` fijo y `revoke` a `public`/`anon`. |
| Participantes de `localStorage` sin fila en `participants` | Se bloquea la asignación y se muestra un mensaje; el alta real queda para otra spec. |
| `participant_history.date` es `date` y pierde la hora | El filtro por mes usa un rango inclusivo en el límite inferior y exclusivo en el superior. |
| Múltiples consultas al abrir la home | Carga en paralelo con un único estado de carga y un botón de reintento. |
| Mezcla transitoria de puntos mock y reales | Se elimina `demoPointsById` y se deja de escribir puntos en `participantStorage`. |
| El toggle de `read_only` obliga a recargar sesión | Verificar que la migración esté disponible y restaurar la flag al terminar. |

## Lo que **no** está en este spec

- Alta real de participantes ni uso del código de invitación.
- Canje de recompensas.
- Cambios en autenticación, login, guards ni roles.
- Modificación de migraciones ya aplicadas ni del esquema canónico de tablas.

Cada uno de esos puntos, si se implementa, va en su propio spec.
