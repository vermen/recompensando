# SPEC 20 — Aprobación parcial de solicitudes de puntos

> **Estado:** Approved
> **Dependencias:** SPEC 10, SPEC 11, SPEC 19
> **Fecha:** 2026-12-04
> **Objetivo:** Permitir que un `admin` apruebe solo las buenas acciones válidas de una solicitud, registrando únicamente esos puntos y mostrando en el detalle cuántas acciones se aprobaron.

## Alcance

**Incluye:**

- Estado individual `pending | approved | rejected` en cada `point_request_items`.
- Aprobación de un subconjunto de acciones: el `admin` desmarca las indebidas y aprueba el resto.
- La solicitud mantiene sus estados actuales `approved | rejected`. No se agrega un estado parcial.
- Solo las acciones aprobadas crean filas en `point_assignments` + `point_assignment_items` y suman puntos.
- La vista `point_request_details` informa el estado de cada acción y el total aprobado.
- `/solicitudes` muestra casillas por acción y el resumen «Aprobada · 3 de 4 acciones · +X pts».
- «Mis Puntos» muestra qué acciones se aprobaron y cuáles no.
- Backfill de solicitudes ya revisadas para que sus ítems reflejen el estado histórico.

**Fuera de alcance:** nuevo estado `partially_approved`, notas por acción, edición de solicitudes ya revisadas, cambios al flujo de asignación directa del `admin`, notificaciones y canje de recompensas.

## Modelo de datos

- Nuevo tipo `point_request_item_status` con valores `pending`, `approved` y `rejected`.
- Nueva columna `point_request_items.status`, `not null default 'pending'`.
- La suma de puntos de una solicitud se separa en dos valores:
  - `total_points`: suma de todas las acciones solicitadas (sin cambios).
  - `approved_points`: suma solo de las acciones con `status = 'approved'`.
- `point_request_details.items` agrega `itemId` y `status` a cada objeto `jsonb`.
- Los puntos siguen siendo una foto histórica de `point_request_items.points`; no se recalculan desde el catálogo.

## Plan de implementación

1. Crear una migración nueva con timestamp posterior a `20261203145608` que agregue el tipo `point_request_item_status`, la columna `status` y el backfill según el estado de la solicitud.
2. En la misma migración, reemplazar `point_request_details` para incluir `itemId`, `status` y `approved_points`, y recrear la RPC `review_point_request` con la firma `(p_request_id uuid, p_approved_item_ids uuid[], p_review_note text)`.
3. Actualizar `src/lib/pointRequestRepository.ts` con los campos nuevos y el envío de los IDs aprobados.
4. En `src/components/features/requests/PointRequestsPage.tsx`, agregar la selección por acción, el resumen de lo que se aprobará y los badges del historial.
5. En `src/components/features/PointsReport.tsx`, mostrar el estado por acción y el total aprobado al miembro.
6. Actualizar `supabase/schema.sql`, `supabase/README.md` y la sección «Estado del proyecto» de `AGENTS.md`.

## Criterios de aceptación

- [ ] Una solicitud con 4 acciones y 1 indebida permite aprobar 3; se crea una sola asignación con 3 ítems.
- [ ] Los puntos del participante suben solo por la suma de las 3 acciones aprobadas.
- [ ] La acción no aprobada queda con `status = 'rejected'` y la solicitud con `status = 'approved'`.
- [ ] Si se aprueban las 4 acciones, se registran las 4 y el total aprobado coincide con el solicitado.
- [ ] Si no se aprueba ninguna, la solicitud queda `rejected` y no se crea asignación.
- [ ] Un ID de acción de otra solicitud o repetido se rechaza con error.
- [ ] Una solicitud ya revisada no se puede revisar de nuevo.
- [ ] `/solicitudes` muestra casillas, el resumen «N de M acciones» y los badges por acción.
- [ ] «Mis Puntos» muestra las acciones rechazadas y el total aprobado, sin sumar las no aprobadas.
- [ ] `npm run lint` y `npm run build` pasan.

## Decisiones

- **Sí:** mantener `approved` como estado de la solicitud y expresar la parcialidad en los ítems y el total aprobado. Evita un valor nuevo en el enum y conserva el flujo actual.
- **Sí:** guardar el estado por acción en `point_request_items`. Es la única fuente de verdad para saber qué se aprobó.
- **Sí:** crear una sola `point_assignments` con las acciones aprobadas. Mantiene la semántica actual de una aprobación = una asignación.
- **Sí:** array vacío de IDs aprobados equivale a rechazar la solicitud completa.
- **Sí:** una nota general de revisión; no se justifica una nota por acción.
- **No:** permitir aprobar acciones de una solicitud ya revisada. Si hace falta, se crea una solicitud nueva.
- **No:** recalcular puntos con el catálogo actual. Se conserva el valor histórico.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `create or replace` no puede cambiar la firma de `review_point_request` | Se elimina la función anterior y se crea la nueva en la misma migración. |
| Un cliente con la versión anterior llama a la firma vieja durante el despliegue | Migración y frontend se despliegan juntos; el error es inmediato y visible. |
| Solicitudes históricas con ítems sin estado | El backfill copia el estado de `point_requests` a sus ítems en la misma migración. |

## Lo que **no** está en este spec

- Un estado `partially_approved` para la solicitud.
- Notas o motivos por cada acción rechazada.
- Editar o volver a revisar una solicitud ya resuelta.
- Cambios en la asignación directa del `admin` desde la home.
- Notificaciones al miembro.
