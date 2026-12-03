-- Recompensando — reinicio de puntos y solicitudes.
-- Motivo: los valores del catálogo cambiaron después de registrar asignaciones y
-- solicitudes, y los ítems conservan la foto histórica del valor anterior.
-- Se vacía el historial para que los totales se calculen solo con los valores vigentes.
-- Las tablas hijas caen por las FK `on delete cascade`.

delete from public.point_assignments;
delete from public.point_requests;
