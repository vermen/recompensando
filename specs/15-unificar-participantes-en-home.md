# SPEC 15 — Unificar participantes en la home

> **Estado:** Implemented
> **Dependencias:** SPEC 05, SPEC 07, SPEC 08, SPEC 09, SPEC 11, SPEC 12, SPEC 13, SPEC 14
> **Fecha:** 2026-12-02
> **Objetivo:** Unificar en la home toda la gestión de participantes —visualización con puntos, CRUD y baja lógica— eliminando la pantalla duplicada del menú lateral y el botón mock de invitación.

## Por qué existe este spec

La SPEC 14 creó `/participantes` como panel de administración y reutilizó `MemberCard` para su listado. El resultado es que las mismas personas aparecen en dos pantallas: la home con puntos reales y el menú con `0 pts` falsos, porque esa vista no consultaba puntos. No hay participantes duplicados en Supabase; hay dos presentaciones del mismo dato y una de ellas es engañosa. Este spec elimina la segunda pantalla, lleva el CRUD a la home y deja un único lugar donde ver, asignar puntos y administrar participantes.

## Alcance

**Incluye:**

- Eliminar la ruta `/participantes` de `src/router.tsx` y borrar `src/components/features/participants/ParticipantsPage.tsx`.
- Quitar el ítem «Participantes» de `src/components/layout/nav-items.ts`; «Inicio» pasa a ser la única entrada a la grilla.
- Eliminar el botón «Unirme con invitación» de la cabecera de la home, el estado `dialogOpen` asociado y el componente `ParticipantDialog.tsx`, que queda sin usos.
- Añadir a la cabecera de la home un botón «Nuevo participante» visible solo para `admin`.
- Reutilizar `ParticipantFormDialog.tsx` de la SPEC 14 dentro de la home para alta y edición.
- Mostrar dos microbotones por card, visibles solo para `admin`: «Editar» y «Dar de baja». Serán botones compactos y suaves, con icono y etiqueta pequeña, en la esquina superior de la card, sin competir visualmente con el nombre ni con los puntos.
- Ajustar `MemberCard.tsx` para admitir esas acciones sin anidar `<button>` dentro de un `<button>`: el área de selección sigue siendo un botón y las acciones se renderizan como elementos hermanos superpuestos, con `stopPropagation`.
- Añadir un interruptor «Mostrar dados de baja», visible solo para `admin`, que alterna entre `fetchParticipants()` y `fetchAllParticipants()`.
- Marcar las cards inactivas con el badge «Dada de baja» y evitar que se puedan seleccionar para asignar puntos.
- Recargar participantes, puntos y reporte después de crear, editar o dar de baja; si el participante seleccionado se da de baja, limpiar la selección y cerrar los paneles abiertos.
- Conservar sin cambios la migración con `active`, las políticas RLS, el repositorio de participantes y la RPC `assign_points`.
- Verificación con `npm run lint`, `npm run build` y prueba en navegador con evidencia en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Reactivación de participantes ni borrado físico.
- Invitaciones reales, canje de códigos, tabla `invitations` ni creación de usuarios en Supabase Auth.
- Gestión de `user_roles` ni pantalla de usuarios: `/usuarios` sigue como placeholder.
- Cambios en `good_actions`, en `/buenas-acciones` ni en la SPEC 13.
- Cambios en las vistas de puntos, en `point_assignments`, en `point_assignment_items` ni en `assign_points`.
- Modificación de migraciones ya aplicadas.
- Diseño de una futura pantalla pública para invitaciones. El destino natural del botón eliminado es `/activar-cuenta`, pero eso se decide en la spec de invitaciones.

## Modelo de datos

No se crean tablas, columnas ni tipos nuevos. Se reutilizan:

- `Member` de `src/types/family.ts` para las cards de la home.
- `ParticipantInput` y `ParticipantRecord` de `src/lib/participantRepository.ts` (SPEC 14).
- `fetchParticipants()` para la vista activa y `fetchAllParticipants()` para el modo «Mostrar dados de baja».
- `createParticipant()`, `updateParticipant()` y `deactivateParticipant()` para el CRUD.

El campo `active` creado en la SPEC 14 sigue siendo la única fuente de la baja lógica. No se añade política de `DELETE`.

## Plan de implementación

1. Ajustar `MemberCard.tsx` para aceptar acciones opcionales de administración sin anidar botones; verificar build.
2. Integrar `ParticipantFormDialog.tsx` en la home y añadir el botón «Nuevo participante» solo para `admin`; verificar build.
3. Añadir los microbotones «Editar» y «Dar de baja» en cada card y el interruptor «Mostrar dados de baja»; verificar build.
4. Eliminar la ruta `/participantes`, `ParticipantsPage.tsx` y el ítem del menú lateral; verificar build.
5. Eliminar «Unirme con invitación», su estado y `ParticipantDialog.tsx` de la home; verificar build.
6. Ajustar el reciclaje de datos tras escribir: recargar puntos y reporte, limpiar selección si el participante se da de baja y bloquear la asignación en inactivos; verificar build.
7. Ejecutar `npm run lint` y `npm run build`; probar en navegador el CRUD integrado, el toggle de inactivos, la vista de `member` y la asignación de puntos; guardar evidencia en `.playwright-mcp/`.
8. Marcar los criterios verificados, cambiar el estado a `Implemented` y hacer commit en la rama `spec-15-unificar-participantes-en-home`.

## Criterios de aceptación

- [x] Ya no existe la ruta `/participantes`, ni `ParticipantsPage.tsx`, ni el ítem «Participantes» en el menú lateral.
- [ ] La home es la única pantalla que muestra las cards de participantes y lo hace con los puntos reales.
- [x] El botón «Unirme con invitación» y `ParticipantDialog.tsx` desaparecen de la UI y del código.
- [x] Solo un usuario `admin` ve «Nuevo participante», los microbotones de cada card y el interruptor «Mostrar dados de baja».
- [ ] Un usuario `member` no ve ningún control de administración.
- [ ] Un formulario válido crea un participante que aparece en la grilla de la home y persiste en Supabase.
- [ ] Editar un participante persiste los cambios y actualiza nombre, rol, frase y tipo en su card.
- [ ] Dar de baja escribe `active = false`; la card desaparece de la vista activa y aparece con el badge «Dada de baja» al activar el interruptor.
- [x] Un participante dado de baja no se puede seleccionar para asignar puntos.
- [x] No existe botón de reactivación ni de borrado físico.
- [ ] Tras crear, editar o dar de baja, puntos y reporte se recargan; si el participante seleccionado se da de baja, la selección se limpia y los paneles se cierran.
- [ ] La asignación de puntos, el reporte y la RPC `assign_points` siguen funcionando igual que en la SPEC 11.
- [x] Ninguna migración ya aplicada fue modificada.
- [x] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Capturas, snapshots y logs de la verificación en navegador están en `.playwright-mcp/`.

## Evidencia de verificación

- La revisión del router, el menú y `Home.tsx` confirma la eliminación de la pantalla duplicada, los controles condicionados al rol y el bloqueo de selección de cards inactivas.
- `npm run lint` y `npm run build` pasaron. Vite solo emitió un aviso no bloqueante por el tamaño del paquete.
- El usuario confirmó que probó la implementación en su navegador y observó que el interruptor incluye a los activos. Ese comportamiento coincide con el alcance: el interruptor agrega los inactivos, no filtra solo las bajas.
- Ajuste posterior solicitado por el usuario: la home usa dos vistas excluyentes, «Activos» (por defecto) y «Dados de baja». Si no hay bajas, muestra un estado vacío sin volver a listar los activos.
- El snapshot `.playwright-mcp/spec15-route-initial.yml` muestra el login, no los flujos autenticados. Queda pendiente confirmar el alta, edición y baja con persistencia, la vista como `member` y la asignación y reporte de puntos.

## Decisiones

- **Sí:** unificar todo en la home. Elimina las dos versiones de la misma pantalla y deja un único lugar para ver y administrar participantes.
- **Sí:** quitar el ítem «Participantes» del menú. «Inicio» ya lleva a esa pantalla; dejar las dos sería duplicar la navegación.
- **Sí:** microbotones «Editar» y «Dar de baja» en cada card, discretos y con `aria-label`. Dan acceso rápido sin convertir la card en una barra de herramientas.
- **Sí:** usar «Dar de baja» y no «Eliminar». La baja es lógica y conserva el historial de puntos.
- **Sí:** interruptor «Mostrar dados de baja» solo para `admin`. Sin él, una baja lógica no se podría volver a ver.
- **Sí:** eliminar «Unirme con invitación». Es un flujo mock de `localStorage` que ya no tiene sentido dentro de la home; su reemplazo real va en la spec de invitaciones, probablemente en `/activar-cuenta`.
- **Sí:** conservar la migración y el repositorio de la SPEC 14. Solo cambia la presentación; el modelo de datos es válido.
- **No:** reactivación, borrado físico, invitaciones, Auth, cambios en puntos ni cambios en buenas acciones. Cada uno merece su propia spec.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Anidar botones dentro del botón de selección de `MemberCard` produce HTML inválido | Reestructurar la card para que las acciones sean hermanas del botón de selección y detener la propagación del clic. |
| La home queda recargada visualmente | Acciones compactas, solo para `admin`, y sin columna de puntos adicional: los puntos ya están en la card. |
| Dar de baja al participante seleccionado deja el reporte apuntando a un inactivo | Limpiar selección, cerrar paneles y recalcular al terminar la escritura. |
| Alguien tiene marcado `/participantes` | La ruta comodín `*` redirige a `/`, así que la URL antigua vuelve a la home. |
| Desaparece el único formulario de ingreso mock hasta que existan invitaciones reales | Decisión aceptada y documentada como pendiente para la spec de invitaciones. |

## Lo que **no** está en este spec

- Pantalla de invitaciones ni canje de códigos.
- Activación real de cuentas ni alta de usuarios en Auth.
- Reactivación de participantes dados de baja.
- Gestión de roles ni pantalla de usuarios.
- Cambios en la asignación de puntos, el reporte ni las vistas de Supabase.
- Cambios en el módulo de buenas acciones.

Cada uno de esos puntos, si se implementa, va en su propio spec.
