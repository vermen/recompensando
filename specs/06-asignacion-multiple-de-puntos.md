# SPEC 06 — Asignación múltiple de puntos

> **Estado:** Implemented
> **Dependencias:** SPEC 05
> **Fecha:** 2026-11-29
> **Objetivo:** Permitir seleccionar varias buenas acciones distintas a la vez en el panel «Agregar Puntos» y asignar su suma al participante, con un total que se actualiza en tiempo real.

## Por qué existe este spec

El panel actual solo permite una acción por asignación. Se necesita marcar varias buenas acciones en una sola operación y ver la suma acumulada antes de confirmar. La conexión con Supabase queda para el siguiente spec.

## Alcance

**Incluye:**

- Selección múltiple de acciones **distintas** sobre el catálogo `goodActions` existente (9 acciones), sin repeticiones.
- Fila «Total a asignar: +N pts» y botón «Asignar +N pts» que se actualizan al marcar o desmarcar.
- Botón deshabilitado cuando no hay acciones seleccionadas.
- Una sola asignación suma la totalidad de las acciones marcadas y limpia la selección al cerrar.
- Cada acción marcada genera una entrada en el historial del participante con su fecha actual.
- El panel «Mis Puntos» muestra el historial propio del participante, con una entrada por acción asignada.
- Persistencia en `localStorage` (`recompensando:participantes:v1`) mediante el mecanismo ya existente.
- Evidencia de Playwright en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Supabase, auth, RLS ni escritura remota.
- Repetir la misma acción o contadores de cantidad.
- Un total global que sume a todos los participantes.
- Agrupar las acciones en una sola entrada de historial.
- Canje de recompensas ni nuevas reglas de puntos.
- Edición o borrado de entradas del historial.

## Modelo de datos

`src/types/family.ts`:

```ts
type FamilyViewState = {
  selectedMemberId: string | null
  selectedActionIds: string[]
  activePanel: Panel
}

type Member = {
  id: string
  name: string
  role: string
  avatar: string
  points: number
  trait: string
  type: ParticipantType
  birthDate?: string
  relationship?: string
  email?: string
  invitedBy?: string
  history?: PointsEntry[]
}
```

`PointsEntry` ya existe: `{ action, date, points, icon }`. La fecha se genera con `new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })`.

El total es derivado, no se guarda: `sum(goodActions.filter(a => selectedActionIds.includes(a.id)).map(a => a.points))`.

## Plan de implementación

1. Cambiar `selectedActionId` por `selectedActionIds: string[]` en `FamilyViewState` y añadir `history?: PointsEntry[]` a `Member`. Verificar build.
2. En `useFamilyView.ts`: reemplazar `selectAction` por `toggleAction(id)` (sin duplicados) y dejar `assignActions` sumando los puntos de la selección. Verificar que asignar una acción sigue funcionando.
3. En `useFamilyView.ts`: al asignar, agregar una `PointsEntry` por acción al `history` del participante y persistir; limpiar selección al cerrar.
4. En `ActionsPanel.tsx`: botones con `aria-pressed` para selección múltiple, fila de total en vivo y etiqueta del botón con el total.
5. En `PointsReport.tsx`: usar `member.history ?? pointsHistory` para el historial.
6. En `Home.tsx`: pasar `selectedActionIds`, `onToggleAction` y `onAssign={view.assignActions}` al panel.
7. Verificar en navegador: selección múltiple, total en vivo, suma correcta, entradas de historial, persistencia y consola.
8. Guardar capturas, snapshots y logs en `.playwright-mcp/`; ejecutar `npm run lint` y `npm run build`.

## Criterios de aceptación

- [ ] Se pueden marcar varias acciones distintas a la vez.
- [ ] Una acción marcada no se puede marcar dos veces.
- [ ] La fila «Total a asignar» muestra la suma exacta y se actualiza al marcar/desmarcar.
- [ ] El botón dice «Asignar +N pts» con el mismo total y está deshabilitado con cero seleccionadas.
- [ ] Al asignar, los puntos del participante aumentan solo una vez por la suma total.
- [ ] El panel se cierra y la selección queda vacía tras asignar.
- [ ] Cada acción marcada genera una entrada en el historial con sus puntos y la fecha actual.
- [ ] El panel «Mis Puntos» muestra esas entradas para el participante.
- [ ] Tras recargar persisten los puntos y el historial.
- [ ] El contador «Mis Puntos» de la cabecera muestra los puntos del participante que abre el informe.
- [ ] «Total del mes» es la suma de las entradas del historial del participante.
- [ ] «Total acumulado» coincide con «Puntos actuales» del participante.
- [ ] No hay conexión ni código de Supabase.
- [ ] Responsive a 375 px y `prefers-reduced-motion`.
- [ ] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Capturas, snapshots y logs están en `.playwright-mcp/`.

## Decisiones

- **Sí:** acciones distintas seleccionables; total derivado de la suma.
- **Sí:** total en vivo en fila y en el botón.
- **Sí:** una entrada de historial por acción asignada.
- **Sí:** persistencia con `localStorage` y clave `recompensando:participantes:v1`.
- **Sí:** cabecera y totales del informe sincronizados con el participante.
- **No:** repeticiones, cantidades ni Supabase.
- **No:** historial agrupado ni edición de entradas.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Selección residual al cerrar el modal | Limpiar `selectedActionIds` en `assignActions` y `closePanel`. |
| Historial global mezclado con el personal | `member.history ?? pointsHistory` mantiene el ejemplo como fallback. |
| Suma duplicada por StrictMode | Calcular la suma fuera del updater de estado y persistir una sola vez. |

## Lo que **no** está en este spec

- Supabase ni autenticación.
- Repetición de acciones o contadores.
- Cambios en el contador global ni en las recompensas.

Cada uno de esos puntos, si se implementa, va en su propio spec.
