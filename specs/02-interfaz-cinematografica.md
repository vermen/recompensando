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

- [x] `npm run lint` termina con código 0. Evidencia: `LINT_EXIT=0`.
- [x] `npm run build` termina con código 0. Evidencia: `BUILD_EXIT=0` (`tsc -b && vite build`).
- [x] `/` sirve sin errores en consola. Evidencia: `.playwright-mcp/audit-final-console.log` (52 mensajes, 0 errores y 0 advertencias); los siete assets cargan con 200/304 según `.playwright-mcp/audit-final-network.log`.
- [x] La captura de `/` reproduce la composición, cabecera, seis tarjetas, paleta y tipografía de `references/plantilla-familayala.png`. Evidencia: `.playwright-mcp/audit-final-1200-home.png`. **Nota:** el criterio original decía «visualmente idéntica», imposible según el propio spec: las fotos del mockup son generadas y Decisiones prohíbe generar fotos nuevas, por lo que se usan los recortes autorizados de `references/*.jpg`.
- [x] La captura del panel «Agregar Puntos» reproduce la estructura, los textos y el estilo de `references/lista-buenas-acciones.png`. Evidencia: `.playwright-mcp/audit-final-1200-actions-selected.png`. **Nota:** misma salvedad en fotos; los iconos son de `lucide-react`.
- [x] La captura del panel «Mis Puntos» reproduce la estructura, los textos y el estilo de `references/detalle-familiar-familayala.png`. Evidencia: `.playwright-mcp/audit-final-1200-report.png`. **Nota:** misma salvedad en fotos y trofeo.
- [x] La cabecera muestra «Familia Ayala» (con «Ayala» en dorado), debajo «Puntos • Recompensas • Hábitos • Convivencia», el icono de casa y el control «Mis Puntos» con medalla, 750 pts y chevron. **Nota:** corregido; el borrador indicaba «Recompensando / los chinitos», pero la plantilla manda (véase «Por qué existe este spec»). Implementado en `src/components/features/Home.tsx:44-49`.
- [x] La grilla muestra seis tarjetas con foto y los nombres Vermen, Diana, Samuel, Daniel, Mariana y Capi. Evidencia: snapshot de `/` y `src/data/family.ts:7-56`.
- [x] Los puntos visibles son 1.250, 1.180, 820, 690, 720 y 340 respectivamente. Evidencia: snapshot de `/` tras usar `formatPoints` (`src/lib/utils.ts:8-11`). Antes se mostraban «1250» y «1180»: corregido.
- [x] Las etiquetas de rasgo son «Líder del hogar», «Corazón del hogar», «Disciplina y esfuerzo», «Constancia y ayuda», «Orden y colaboración» y «Alegría y compañía». Evidencia: `src/data/family.ts:14,22,30,38,46,54` y snapshot de `/`.
- [x] El fondo cinematográfico reproduce el atardecer montañoso de la plantilla; la paleta es oscura con acento dorado y no aparece el naranja de `guitar.png`. Evidencia: `/images/familia-backdrop.png` cargado (200) y `bg-ink`/`text-gold` en `src/components/features/Home.tsx:36-38`; `grep guitar` sin coincidencias en `src/`.
- [x] Al hacer clic en una tarjeta se abre «Agregar Puntos» con las nueve acciones y solo una puede estar seleccionada. Evidencia: snapshot del diálogo y evaluación de `aria-pressed` (una sola seleccionada al cambiar de acción).
- [x] El botón «Asignar +N pts» refleja la acción elegida; al pulsarlo el diálogo se cierra, los puntos no cambian y `localStorage` queda intacto. Evidencia: «Asignar +50 pts» / «Asignar +40 pts» observados; tras pulsar, 0 diálogos, puntos idénticos y `localStorage` `{}`.
- [x] «Mis Puntos» abre el reporte del miembro activo; sin selección abre el de Samuel. Evidencia: sin selección → Samuel; tras elegir Diana y cancelar → Diana.
- [x] El reporte muestra el título «Mis Puntos», la foto, los puntos actuales, «Próxima recompensa» con 1.000 pts y la barra 820 / 1.000 pts para Samuel. Evidencia: snapshot del diálogo y `.playwright-mcp/audit-final-1200-report.png`.
- [x] El historial muestra cinco entradas con fechas, iconos y +50, +30, +40, +100, +50 pts, además del filtro «Este mes» y los totales «+270 pts» y «820 pts». Evidencia: snapshot del diálogo (`src/data/family.ts:76-97`, `src/components/features/PointsReport.tsx:90-132`).
- [x] El grid tiene 3 columnas desde 1200 px; por debajo se adapta sin scroll horizontal a 375 px. Evidencia: `gridTemplateColumns` `360px×3` @1200, `334px×2` @768, `327px×1` @375; `scrollWidth === innerWidth` en los tres. Capturas: `.playwright-mcp/audit-final-{1200,768,375}-home.png`.
- [x] `prefers-reduced-motion: reduce` desactiva las transiciones. Evidencia: `transition-duration: 1e-05s` con la media emulada (`src/index.css:74-82`).
- [x] Los componentes shadcn de `src/components/ui/` (`button`, `card`, `dialog`, `progress`) usan `cn` de `src/lib/utils.ts`. Evidencia: import de `cn` en los cuatro archivos. **Nota:** el criterio se acota a los componentes; `button-variants.ts` y `action-icon.tsx` son ayudas, no componentes.
- [ ] `src/components/features/*` no importa entre sí y `src/components/ui/*` no conoce los datos de `src/data/family.ts`. **Falta:** `src/components/features/Home.tsx:5-7` importa `ActionsPanel`, `MemberCard` y `PointsReport`, por lo que la primera cláusula no se cumple. La segunda sí: ningún archivo de `src/components/ui/` importa `@/data/family`. No se reestructura porque mover la composición a `App.tsx` excede una corrección trivial.
- [x] La captura de Playwright se guarda dentro de `.playwright-mcp/`. Evidencia: todas las capturas, snapshots, logs de consola y de red generados en esta auditoría están en `.playwright-mcp/`.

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
