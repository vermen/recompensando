# SPEC 02 — Interfaz familiar cinematográfica con shadcn/ui

> **Estado:** Aprobado
> **Dependencias:** SPEC 01
> **Fecha:** 2026-11-26
> **Objetivo:** Recrear con fidelidad visual total la home de Familia Ayala y sus paneles de buenas acciones y reporte de puntos, idénticos a las referencias, usando shadcn/ui y una estructura de capas simple.

## Por qué existe este spec

SPEC 01 entregó la base funcional con avatares de iniciales y paleta oscura/dorada. Las referencias definen una identidad distinta: fotos reales, tarjetas con relieve, cabecera con el subtítulo «Puntos • Recompensas • Hábitos • Convivencia» y dos paneles superpuestos.

La fidelidad visual es el criterio dominante de este spec. El resultado debe verse idéntico a `references/plantilla-familayala.png` en la home y a `references/lista-buenas-acciones.png` y `references/detalle-familiar-familayala.png` en los paneles, sin conformarse con una aproximación estética.

Este spec se enmendó después de la aprobación porque la plantilla de home incluía seis tarjetas y datos distintos al borrador original. La plantilla manda.

## Alcance

**Incluye:**

- Instalar `tailwindcss` y `@tailwindcss/vite`, configurar el alias `@/*` y crear `components.json` con los componentes shadcn mínimos: `button`, `card`, `dialog`, `progress`.
- Recortar cinco avatares reales desde `references/*.jpg` a `public/photos/`, más el avatar de Capi recortado de `references/plantilla-familayala.png`. De `vermen.jpg` se extrae solo Vermen, ignorando a las demás personas de la foto grupal.
- Crear el fondo cinematográfico a partir de la franja superior de `references/plantilla-familayala.png`, completada con un gradiente que reproduzca el atardecer montañoso.
- Home `/`: cabecera con marca, icono de casa, subtítulo y control «Mis Puntos» con medalla, 750 pts y chevron; grilla de seis tarjetas con foto, nombre, rol, puntos y etiqueta de rasgo.
- Panel «Agregar Puntos»: al hacer clic en una tarjeta se abre un diálogo con nueve buenas acciones, selección única y botón «Asignar +N pts».
- Panel «Mis Puntos»: al pulsar el control de la cabecera se abre el reporte con puntos actuales, próxima recompensa, historial y totales.
- Estructura por capas: `src/components/ui/*`, `src/components/features/*`, `src/data/family.ts`, `src/hooks/useFamilyView.ts`, `src/lib/utils.ts`, `src/types/family.ts`.
- Diseño responsive y `prefers-reduced-motion`; evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Sumar puntos, mutar el historial o escribir en `localStorage`.
- Modificar `src/hooks/useFamilyStore.ts` ni el contrato de SPEC 01.
- Canje de recompensas, reglas de negocio y persistencia.
- Backend, router, autenticación y dependencias ajenas a shadcn/Tailwind.
- Generar fotos nuevas de los familiares ni ampliar la grilla más allá de las seis tarjetas de la plantilla.

## Modelo de datos

```ts
type Member = {
  id: string
  name: string
  role: string
  avatar: string
  points: number
  trait: string
}

type GoodAction = {
  id: string
  label: string
  points: number
  icon: string
}

type Reward = { name: string; cost: number; icon: string }

type PointsEntry = {
  action: string
  date: string
  points: number
  icon: string
}

type FamilyViewState = {
  selectedMemberId: string | null
  selectedActionId: string | null
  activePanel: "none" | "actions" | "report"
}
```

`src/data/family.ts` exporta los datos mock de `references/plantilla-familayala.png`: Vermen 1.250 (Papá, «Líder del hogar»), Diana 1.180 (Mamá, «Corazón del hogar»), Samuel 820 (Hijo mayor, «Disciplina y esfuerzo»), Daniel 690 (Hijo, «Constancia y ayuda»), Mariana 720 (Hija, «Orden y colaboración») y Capi 340 (Perrito de la familia, «Alegría y compañía»). El control de la cabecera muestra 750 pts, constante independiente de los miembros. Las nueve acciones van de +30 a +100 pts. La recompensa compartida es «Tiempo extra de videojuegos», 1.000 pts. El historial compartido tiene cinco entradas: +50, +30, +40, +100, +50 = +270 pts. El estado de `useFamilyView` es solo local, sin persistencia.

## Plan de implementación

1. Instalar `tailwindcss` y `@tailwindcss/vite`; agregar el plugin a `vite.config.ts` conservando `react()` y el preset de React Compiler; configurar el alias `@`. Verificar `npm run dev` y `npm run build`.
2. Declarar `baseUrl` y `paths` para `@/*` en `tsconfig.app.json` y `tsconfig.node.json`, y crear `components.json` con los alias `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks`. Verificar `npm run build`.
3. Agregar `@import "tailwindcss"` a `src/index.css`, migrar los tokens oscuro/dorado y conservar `prefers-reduced-motion`. Verificar `npm run build`.
4. Instalar los componentes shadcn `button`, `card`, `dialog` y `progress` con la CLI. Verificar que `src/components/ui/*` y `src/lib/utils.ts` existen y que `npm run build` pasa.
5. Crear `src/types/family.ts` y `src/data/family.ts` con los tipos y los seis miembros, las nueve acciones, la recompensa, el historial y los 750 pts. Verificar `npm run build`.
6. Recortar las cinco fotos de `references/` y el avatar de Capi desde `references/plantilla-familayala.png` a avatares cuadrados en `public/photos/`, rotando antes cuando el original esté girado. Verificar que cada avatar carga en el navegador.
7. Crear el fondo cinematográfico desde la franja superior de `references/plantilla-familayala.png` y verificar que carga en `/`.
8. Crear `src/hooks/useFamilyView.ts` con el estado local y sin persistencia. Verificar `npm run build`.
9. Crear `src/components/features/Home.tsx` y `MemberCard.tsx` con cabecera, grilla de seis tarjetas y control «Mis Puntos». Verificar la home en `/`.
10. Crear `ActionsPanel.tsx` con las nueve acciones, selección única y botón «Asignar +N pts» con feedback visual y cierre. Verificar la interacción desde una tarjeta.
11. Crear `PointsReport.tsx` con puntos, recompensa, historial y totales. Verificar que se abre desde «Mis Puntos».
12. Integrar todo en `src/App.tsx`, retirar los componentes de SPEC 01 que queden sin uso, y verificar `npm run lint`, `npm run build` y una captura de Playwright en `.playwright-mcp/`.

Cada paso deja la aplicación ejecutable.

## Criterios de aceptación

- [ ] `npm run lint` termina con código 0.
- [ ] `npm run build` termina con código 0.
- [ ] `/` sirve sin errores en consola.
- [ ] La captura de `/` es visualmente idéntica a `references/plantilla-familayala.png`: composición, cabecera, seis tarjetas, paleta y tipografía.
- [ ] La captura del panel «Agregar Puntos» es visualmente idéntica a `references/lista-buenas-acciones.png`.
- [ ] La captura del panel «Mis Puntos» es visualmente idéntica a `references/detalle-familiar-familayala.png`.
- [ ] La cabecera muestra «Familia Ayala», el icono de casa, el subtítulo «Puntos • Recompensas • Hábitos • Convivencia» y el control «Mis Puntos» con medalla, 750 pts y chevron.
- [ ] La grilla muestra seis tarjetas con foto y los nombres Vermen, Diana, Samuel, Daniel, Mariana y Capi.
- [ ] Los puntos visibles son 1.250, 1.180, 820, 690, 720 y 340 respectivamente.
- [ ] Las etiquetas de rasgo son «Líder del hogar», «Corazón del hogar», «Disciplina y esfuerzo», «Constancia y ayuda», «Orden y colaboración» y «Alegría y compañía».
- [ ] El fondo cinematográfico reproduce el atardecer montañoso de la plantilla; la paleta es oscura con acento dorado y no aparece el naranja de `guitar.png`.
- [ ] Al hacer clic en una tarjeta se abre «Agregar Puntos» con las nueve acciones y solo una puede estar seleccionada.
- [ ] El botón «Asignar +N pts» refleja la acción elegida; al pulsarlo el diálogo se cierra, los puntos no cambian y `localStorage` queda intacto.
- [ ] «Mis Puntos» abre el reporte del miembro activo; sin selección abre el de Samuel.
- [ ] El reporte muestra el título «Mis Puntos», la foto, los puntos actuales, «Próxima recompensa» con 1.000 pts y la barra 820 / 1.000 pts para Samuel.
- [ ] El historial muestra cinco entradas con fechas, iconos y +50, +30, +40, +100, +50 pts, además del filtro «Este mes» y los totales «+270 pts» y «820 pts».
- [ ] El grid tiene 3 columnas desde 1200 px; por debajo se adapta sin scroll horizontal a 375 px.
- [ ] `prefers-reduced-motion: reduce` desactiva las transiciones.
- [ ] Los componentes de `src/components/ui/` son shadcn reales y usan `cn` de `src/lib/utils.ts`.
- [ ] `src/components/features/*` no importa entre sí y `src/components/ui/*` no conoce los datos de `src/data/family.ts`.
- [ ] La captura de Playwright se guarda dentro de `.playwright-mcp/`.

## Decisiones

- **Sí:** instalar Tailwind CSS v4, `@tailwindcss/vite` y la CLI de shadcn. SPEC 01 prohibía dependencias nuevas; esta decisión la sustituye explícitamente.
- **Sí:** fidelidad visual total. La plantilla de home manda sobre el borrador original: seis tarjetas, 750 pts en la cabecera y los datos exactos de la imagen.
- **Sí:** enmienda del spec tras la aprobación, autorizada por el usuario al detectar el conflicto con la plantilla.
- **Sí:** datos mock estáticos. El usuario pidió solo la parte visual, así que no hay mutación ni persistencia.
- **Sí:** renombrar «Mi progreso» a «Mis Puntos». Un solo control evita duplicar funciones.
- **Sí:** «Asignar» produce solo feedback visual. El historial del reporte sigue siendo mock.
- **Sí:** los paneles son guía visual; las cinco fotos humanas son recortes de los JPG proporcionados.
- **Sí:** Capi y el fondo se recortan de `plantilla-familayala.png` por no existir fuentes separadas. Es la única excepción a no usar mockups como assets.
- **Sí:** sin selección, «Mis Puntos» muestra el reporte de Samuel por ser el miembro usado en la referencia del panel.
- **No:** backend, router, autenticación, canje de recompensas ni reglas de negocio.
- **No:** copiar íntegramente los PNG de los paneles como assets.
- **Nota:** el alias `@/*` va en `tsconfig.app.json` y `tsconfig.node.json` porque `tsconfig.json` es un solution file (`files: []`).
- **Nota:** se conserva React Compiler tal como está; el plugin de Tailwind se agrega sin introducir un segundo transform de Babel.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La CLI de shadcn sobrescribe estilos o tokens | Revisar el diff después de cada componente y restaurar `prefers-reduced-motion` y la paleta. |
| Fotos rotadas o con varias personas | Rotar antes de recortar y verificar que el rostro quede centrado en el avatar. |
| El recorte de Capi incluya bordes de la tarjeta | Aislar el círculo de la foto y recortar con margen interior. |
| El fondo recortado no cubra toda la cabecera | Complementar con gradiente y comparar con Playwright contra la plantilla. |
| Tailwind convive con React Compiler | Verificar `npm run build` después de instalar el plugin; no duplicar Babel. |
| Diálogos en pantallas pequeñas | Scroll interno dentro del diálogo y sin scroll horizontal a 375 px. |

## Lo que **no** está en este spec

- Suma real de puntos ni historial persistido.
- Canje de recompensas.
- Modificación del store de SPEC 01.
- Backend, rutas ni autenticación.
- Copia íntegra de los mockups como assets.

Cada uno de esos puntos va en su propio spec.
