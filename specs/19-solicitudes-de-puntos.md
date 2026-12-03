# SPEC 19 — Solicitudes de puntos con aprobación

> **Estado:** Approved
> **Dependencias:** SPEC 08, SPEC 11, SPEC 17
> **Fecha:** 2026-12-02
> **Objetivo:** Permitir que una cuenta `member` solicite puntos por sus propias buenas acciones y que un `admin` apruebe o rechace la solicitud.

## Alcance

**Incluye:**

- Un `member` solo puede solicitar puntos para su propio participante activo vinculado. El destino se resuelve en la base de datos desde `auth.uid()`, no desde el cliente.
- La solicitud puede incluir varias buenas acciones y queda en estado `pending`. No suma puntos.
- Una pantalla administrativa `/solicitudes` lista pendientes e historial y permite aprobar o rechazar.
- Aprobar crea `point_assignments` + `point_assignment_items` reutilizando el valor histórico de la solicitud. Rechazar solo cambia el estado.
- El `member` ve el estado de sus solicitudes dentro de «Mis Puntos».
- Las tarjetas de otros participantes dejan de abrir el panel de acciones para un `member`; puede consultarlas desde el selector de «Mis Puntos».

**Fuera de alcance:** notificaciones, edición de solicitudes enviadas, canje de recompensas, cambios al flujo de asignación directa del `admin`.

## Modelo de datos

- `point_request_status`: `pending | approved | rejected`.
- `point_requests`: participante destino, solicitante, estado, revisor, fechas y notas.
- `point_request_items`: acciones solicitadas con el valor de puntos al momento de solicitar.
- Vista `point_request_details` con el detalle y los items en `jsonb`.
- RLS de lectura: cada cuenta ve sus solicitudes; `admin` ve todas. Sin escritura directa.

## RPC

- `request_points(p_action_ids text[], p_note text)`: resuelve el participante propio activo, valida acciones y crea la solicitud `pending`.
- `review_point_request(p_request_id uuid, p_approve boolean, p_review_note text)`: solo `admin`; bloquea la fila con `for update`, exige estado `pending` y apueba o rechaza.

## Criterios de aceptación

- [ ] Un `member` solo puede abrir el panel de acciones de su propio perfil.
- [ ] Enviar una solicitud no modifica `participant_points` ni el historial.
- [ ] Un `admin` puede aprobar una solicitud pendiente y los puntos aparecen de inmediato en el participante.
- [ ] Un `admin` puede rechazarla sin registrar puntos.
- [ ] Una solicitud aprobada o rechazada no se puede revisar dos veces.
- [ ] El `member` ve sus solicitudes y estados dentro de «Mis Puntos».
- [ ] `npm run lint` y `npm run build` pasan.

## Decisiones

- **Sí:** el destino de la solicitud es siempre el participante propio del `member`.
- **Sí:** varias acciones por solicitud y revisión en bloque.
- **Sí:** aprobar registra los puntos con el valor histórico, no con el valor actual del catálogo.
- **No:** permitir que un `member` solicite puntos para otros participantes.
