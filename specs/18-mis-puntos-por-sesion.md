# SPEC 18 — Mis Puntos según la sesión

> **Estado:** Draft  
> **Dependencias:** SPEC 07, SPEC 08, SPEC 09, SPEC 11, SPEC 15  
> **Fecha:** 2026-12-02  
> **Objetivo:** Abrir «Mis Puntos» en el perfil activo vinculado a la sesión y permitir consultar el reporte de otros participantes activos desde el mismo panel.

## Alcance

**Incluye:**

- Al entrar en Inicio, el botón «Mis Puntos» muestra el saldo del participante activo vinculado a la cuenta. Pulsarlo siempre abre ese reporte, incluso si lo último que se consultó fue otro perfil.
- Un selector «Ver puntos de» dentro del reporte permite a `admin` y `member` elegir cualquier participante activo. Cambiar de perfil actualiza nombre, foto, saldo, historial y progreso sin cerrar el panel.
- Mostrar cuántos puntos faltan para la recompensa actual, sin cambiar su costo ni las reglas de acumulación.
- Para una cuenta sin vínculo activo, mostrar «Tu cuenta no está vinculada a un participante activo». El selector sigue accesible para `admin` y `member`, pero no se abre automáticamente un reporte ajeno.

**Fuera de alcance:** gestión de cuentas o vínculos, acceso a reportes de participantes dados de baja desde el selector, cambios en permisos de asignación, canje de recompensas o políticas de lectura de puntos.

## Modelo de datos

- Sin tablas ni columnas nuevas. Se reutiliza el vínculo único `participants.auth_user_id` con el UUID de la sesión y se comprueba `participants.active`.
- Separar en el estado de frontend el perfil propio, el participante consultado en el reporte y el participante seleccionado para asignar puntos. Cambiar de sesión o cerrar el reporte no conserva la selección ajena.
- Mantener las consultas y vistas de puntos, historial y totales mensuales. El faltante se deriva de `max(costo - saldo, 0)`.

## Plan de implementación

1. Añadir una consulta del participante activo vinculado en `src/lib/participantRepository.ts`. Resolverlo en `src/components/features/Home.tsx` a partir de `src/hooks/useAuthSession.ts` y evitar reutilizar datos de otra sesión.
2. En `src/hooks/useFamilyView.ts`, separar la selección del reporte de la selección de asignación. Cargar historial por participante y período, descartando respuestas anteriores si se cambia de selección o sesión.
3. En `src/components/features/PointsReport.tsx`, añadir el selector, el aviso de cuenta sin vínculo y el faltante para la recompensa. Conectar el botón «Mis Puntos» de Inicio al perfil propio, no al último participante consultado.

## Criterios de aceptación

- [ ] Al entrar con una cuenta vinculada, el botón y el primer reporte muestran el saldo y el historial de su participante.
- [ ] `admin` y `member` pueden seleccionar otro participante activo; se actualizan saldo, historial y progreso, y la cabecera de Inicio mantiene el saldo propio.
- [ ] Cerrar y volver a abrir «Mis Puntos» vuelve al perfil propio. Cambiar de cuenta nunca muestra el perfil de la sesión anterior.
- [ ] Una cuenta sin vínculo o vinculada a un participante inactivo muestra el aviso y el selector, sin atribuirse puntos de otra persona.
- [ ] Si se cambia rápidamente de participante o período, no aparece historial de una selección anterior. Se mantienen los estados de carga y error.
- [ ] Con recompensa disponible se muestra el faltante, sin valores negativos. No se modifica el flujo de asignación ni sus permisos.
- [ ] `npm run lint` y `npm run build` pasan. Se verifica en navegador con una cuenta vinculada y otra sin vínculo.

## Decisiones

- **Sí:** «Mis Puntos» siempre empieza en el perfil propio; consultar a otra persona es una acción explícita dentro del reporte.
- **Sí:** conservar la consulta de otros participantes activos para ambos roles, sin dar a `member` permisos de escritura.
- **No:** elegir el primer participante como sustituto para una cuenta no vinculada.

## Lo que **no** está en este spec

- Administrar cuentas o asignar vínculos. La SPEC 17 solo agrega un listado y no es un requisito técnico para resolver «Mis Puntos».
