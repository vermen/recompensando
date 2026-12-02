# SPEC 13 — CRUD de buenas acciones

> **Estado:** Implemented
> **Dependencias:** SPEC 08, SPEC 10, SPEC 11, SPEC 12
> **Fecha:** 2026-12-01
> **Objetivo:** Permitir que el rol `admin` cree, edite y dé de baja buenas acciones desde `/buenas-acciones`, con persistencia en Supabase y sin cambiar la asignación de puntos.

## Por qué existe este spec

La SPEC 12 creó la ruta `/buenas-acciones` como pantalla «Próximamente». Hoy el catálogo de `good_actions` solo se lee desde Supabase y no existe forma de mantenerlo desde la UI: no hay políticas RLS de escritura ni formularios. Gestionar las acciones es el primer módulo de administración real y sirve de base para los CRUD de participantes y usuarios.

## Alcance

**Incluye:**

- Migración nueva con políticas RLS de `INSERT`, `UPDATE` y `DELETE` en `good_actions`, restringidas a usuarios con rol `admin` en `user_roles`.
- Actualización de `supabase/schema.sql` para reflejar las políticas nuevas.
- Guard `RequireAdmin` en `src/components/features/auth/RouteGuards.tsx`, aplicado a la ruta `/buenas-acciones`.
- Repositorio `src/lib/goodActionsRepository.ts` con lectura de todas las acciones (activas e inactivas), alta, edición y baja lógica.
- Exportación de la lista fija de iconos desde `src/components/ui/action-icon.tsx`.
- Vista `src/components/features/good-actions/GoodActionsPage.tsx` con listado, alta, edición y baja.
- Diálogo `src/components/features/good-actions/GoodActionDialog.tsx` con campos `label`, `points` e `icon`.
- Validación: `label` no vacío, `points` entero mayor que 0, `icon` elegido de la lista fija.
- Baja lógica mediante `active = false`; la acción deja de aparecer en el catálogo de la home pero permanece en el historial.
- Estados de carga y error con mensaje legible y opción de reintento.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Borrado físico de acciones ni reactivación de las dadas de baja.
- Edición de `rewards`, participantes, usuarios ni `user_roles`.
- Cambios en `assign_points`, `point_assignments`, `point_assignment_items` ni en las vistas de puntos.
- Cambios en la home, en `ActionsPanel` ni en `PointsReport`, salvo el efecto natural del catálogo.
- Alta real de participantes, invitaciones ni creación de cuentas.
- Modificación de migraciones ya aplicadas.

## Modelo de datos

No se crean tablas ni columnas nuevas. Se reutiliza `good_actions`:

```ts
type GoodAction = {
  id: string
  label: string
  points: number
  icon: string
  active: boolean
}
```

La lista de iconos permitidos se deriva de las claves de `icons` en `src/components/ui/action-icon.tsx` (`BedDouble`, `BookOpen`, `Brush`, `CalendarDays`, `Gamepad2`, `Heart`, `Paintbrush`, `Sprout`, `Trash2`, `Utensils`, `Users`, `WashingMachine`) y se exporta como `goodActionIconNames`. `Sparkles` sigue siendo solo el icono de respaldo, no una opción editable.

Las políticas nuevas comprueban la pertenencia al rol `admin` con el mismo patrón que ya usan `point_assignments` y `point_assignment_items`:

```sql
exists (
  select 1 from public.user_roles
  where auth_user_id = (select auth.uid()) and role = 'admin'
)
```

`fetchCatalog()` ya filtra por `active = true`, así que dar de baja una acción la retira del catálogo sin tocar `pointsRepository.ts`.

## Plan de implementación

1. Cargar la skill `supabase-postgres-best-practices`, inspeccionar el esquema remoto y crear la migración con las tres políticas RLS; actualizar `supabase/schema.sql` y verificar la migración.
2. Exportar `goodActionIconNames` desde `src/components/ui/action-icon.tsx`; verificar build.
3. Crear `src/lib/goodActionsRepository.ts` con las cuatro operaciones; verificar build.
4. Crear `src/components/features/good-actions/GoodActionDialog.tsx` con validación y estados de error; verificar build.
5. Crear `src/components/features/good-actions/GoodActionsPage.tsx` con listado, alta, edición y baja; verificar build.
6. Añadir `RequireAdmin` a `RouteGuards.tsx` y sustituir el placeholder de `/buenas-acciones` en `src/router.tsx`; verificar build.
7. Ejecutar `npm run lint` y `npm run build`; probar en navegador el CRUD como `admin`, el redirect como `member` y la repercusión en el catálogo; guardar evidencia en `.playwright-mcp/`.
8. Marcar los criterios verificados, cambiar el estado a `Implemented` y hacer commit en la rama `spec-13-crud-buenas-acciones`.

## Criterios de aceptación

- [x] Existe una migración nueva con políticas `INSERT`, `UPDATE` y `DELETE` en `good_actions` restringidas a `admin`, y `supabase/schema.sql` las refleja.
- [x] Ninguna de las migraciones ya aplicadas fue modificada.
- [x] `goodActionIconNames` se exporta desde `action-icon.tsx` y el diálogo solo permite esos valores.
- [x] Existen `GoodActionsPage.tsx`, `GoodActionDialog.tsx` y `goodActionsRepository.ts` con las responsabilidades descritas.
- [x] El listado muestra acciones activas e inactivas e identifica cuáles están dadas de baja.
- [x] Un formulario válido crea una acción que persiste en Supabase y aparece en el catálogo de la home.
- [x] Editar `label`, `points` o `icon` persiste los cambios y se refleja en el listado.
- [x] Dar de baja una acción escribe `active = false`; la fila sigue en la BD y desaparece del catálogo.
- [x] El formulario rechaza `label` vacío, `points` menor o igual que 0 y etiquetas de icono fuera de la lista.
- [x] Un usuario `member` que navegue a `/buenas-acciones` es redirigido a `/`.
- [x] Los errores de lectura o escritura muestran un mensaje y permiten reintentar.
- [x] La asignación de puntos, el reporte y la RPC `assign_points` siguen funcionando igual que en la SPEC 11.
- [x] `npm run lint` y `npm run build` terminan con código 0.
- [x] Capturas, snapshots y logs de la verificación en navegador están en `.playwright-mcp/`.

## Decisiones

- **Sí:** baja lógica con `active = false`. `point_assignment_items.action_id` referencia la acción y el borrado físico rompería la trazabilidad.
- **Sí:** iconos de lista fija derivada de `action-icon.tsx`. Evita nombres inválidos y mantiene un sola fuente de verdad.
- **Sí:** redirigir al `member` a `/`. Coherente con la SPEC 12: ese rol no tiene el ítem en el menú.
- **Sí:** editar `label` cambia también el texto del historial. Los puntos ya quedan snapshot en cada asignación; congelar el nombre exigiría una columna nueva y cambiar las vistas.
- **Sí:** migración con políticas `INSERT`, `UPDATE` y `DELETE` para `admin`. Hoy solo existe `SELECT`, así que la UI no podría escribir.
- **No:** borrado físico, reactivación, CRUD de otros módulos ni cambios en el flujo de puntos. Cada uno merece su propia spec.
- **No:** `RequireAdmin` dentro de cada componente. Se centraliza en `RouteGuards.tsx` para reutilizarlo en futuros módulos.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Editar el nombre altera el historial ya registrado | Decisión aceptada explícitamente; los puntos históricos no se recalculan. |
| RLS deniega escrituras si el rol aún no se resolvió | `RequireAdmin` espera al rol antes de renderizar el formulario. |
| Una acción dada de baja siga seleccionable en la home | `fetchCatalog()` ya filtra `active = true`; se verifica en navegador. |
| El MCP remoto está en `read_only` | Desactivar solo para aplicar la migración y restaurar la configuración después. |

## Lo que **no** está en este spec

- Formularios de participantes ni usuarios.
- Reactivación de acciones dadas de baja.
- Solicitudes de puntos con aprobación de admin.
- Invitaciones reales ni alta de cuentas.
- Cambios en Supabase Auth, RLS de otras tablas ni RPC existentes.

Cada uno de esos puntos, si se implementa, va en su propio spec.
