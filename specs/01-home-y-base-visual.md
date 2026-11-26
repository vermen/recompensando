# SPEC 01 — Home y base visual de Familia Ayala

> **Estado:** Implementado
> **Dependencias:** Ninguna
> **Fecha:** 2026-11-26
> **Objetivo:** Convertir `/` en la portada de Familia Ayala con una cuadrícula de miembros y un panel de progreso, usando `references/guitar.png` únicamente como referencia de disposición.

## Por qué existe este spec

La imagen de referencia pertenece a una tienda de guitarras. solo se toma su ritmo visual: banda de cabecera, título centrado, grid de tarjetas y pie. La identidad, los datos y las reglas son propias de Familia Ayala.

## Alcance

**Incluye:**

- Cabecera oscura con la marca "Familia Ayala" y un control "Mi progreso" que abre un panel.
- Panel "Mi progreso": puntos del miembro, barra hacia 100 y estado de recompensa.
- Hero con título centrado y subtítulo breve.
- Grid de tarjetas de miembro: avatar con iniciales, nombre, puntos y barra de progreso.
- Selección de miembro al hacer clic en su tarjeta: la tarjeta queda activa y el panel refleja ese miembro.
- Paleta oscura con acento dorado, tipografías del sistema, diseño responsive y `prefers-reduced-motion`.
- Datos ficticios en `src/data/members.ts` y persistencia versionada en `localStorage`.
- Evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Registro de buenas acciones y mutación de puntos.
- Historial de acciones y canje de recompensa.
- Rutas, backend, autenticación y dependencias nuevas.
- Copiar imágenes, colores o textos de GuitarLA.

## Modelo de datos

```ts
type Member = {
  id: string
  name: string
  initials: string
  points: number
}

type FamilyStore = {
  members: Member[]
  selectedMemberId: string | null
}
```

Clave de `localStorage`: `familia-ayala:v1`. Miembros iniciales: Samuel (75), Daniel (45), Mariana (100). Sin selección, `selectedMemberId` es `null`.

## Plan de implementación

1. Verificar que `~/.config/opencode/opencode.jsonc` pase `--output-dir .playwright-mcp` al MCP de Playwright y que `.gitignore` excluya la carpeta; ajustar si falta.
2. Crear `src/data/members.ts` con el tipo `Member` y los tres miembros ficticios.
3. Crear `src/hooks/useFamilyStore.ts` con hidratación desde `familia-ayala:v1`, persistencia y selección de miembro. Fallback en memoria si `localStorage` no está disponible.
4. Crear `src/components/ProgressPanel.tsx` con puntos, barra hacia 100 y los textos de estado.
5. Crear `src/components/MemberCard.tsx` con avatar de iniciales, puntos, barra y estado activo.
6. Crear `src/components/Header.tsx` con la marca y el control "Mi progreso".
7. Reemplazar el contenido de `src/App.tsx` por la composición de la home y retirar el template de Vite de `src/App.css`.
8. Definir tokens de color, tipografía, grid responsive y `prefers-reduced-motion` en `src/index.css`.
9. Verificar con `npm run lint`, `npm run build` y una captura de Playwright guardada en `.playwright-mcp/`.

Cada paso deja la aplicación ejecutable.

## Criterios de aceptación

- [x] `npm run dev` sirve `/` sin errores en consola.
- [x] La cabecera muestra "Familia Ayala" y un control "Mi progreso".
- [x] Al abrir "Mi progreso" con un miembro seleccionado se ven los puntos, una barra hacia 100 y el estado de recompensa.
  - Nota (auditoría): el criterio original omitía la selección previa; sin miembro seleccionado el panel muestra el estado vacío del criterio siguiente.
- [x] Sin miembro seleccionado, el panel muestra "Aún no hay acciones registradas".
- [x] La home muestra tres miembros con iniciales, nombre, puntos y barra de progreso.
  - Nota (auditoría): se añadió `display: block` a `.member-card__fill` en `src/index.css`; el `<span>` inline no pintaba el relleno de la barra.
- [x] Samuel muestra 75 pts y "Faltan 25 puntos".
- [x] Daniel muestra 45 pts y "Faltan 55 puntos".
- [x] Mariana muestra 100 pts y "Recompensa disponible".
- [x] Al hacer clic en una tarjeta, esa tarjeta queda activa y el panel muestra los puntos de ese miembro.
- [x] La paleta es oscura con acento dorado; no aparece el naranja de la referencia.
- [x] El grid tiene 1 columna por debajo de 768 px, 2 entre 768 y 1199 px, y 3 desde 1200 px.
- [x] No hay scroll horizontal a 375 px de ancho.
- [x] `npm run lint` termina con código 0.
- [x] `npm run build` termina con código 0.
- [x] La captura de Playwright se guarda dentro de `.playwright-mcp/`.

## Decisiones

- **Sí:** `guitar.png` solo como disposición. No se reproducen productos, precios ni colores.
- **Sí:** avatares con iniciales, como en `references/reporte.png`, para no generar imágenes nuevas.
- **Sí:** `localStorage` versionado para preparar el registro de acciones del SPEC 02.
- **Sí:** documentar +10 / +15, meta 100 y recompensa habilitada sin reinicio automático; implementarlas en el SPEC 02.
- **No:** Bootstrap. El repo actual no lo incluye y los estilos son propios.
- **No:** router ni dependencias nuevas.
- **No:** mutar puntos ni canjear recompensas en este spec.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| `localStorage` deshabilitado o lleno | Caer a un store en memoria sin romper la renderización. |
| Un id guardado que ya no existe | Ignorarlo y dejar `selectedMemberId` en `null`. |
| Tipografías no disponibles | Usar stacks del sistema; no instalar fuentes nuevas. |

## Lo que **no** está en este spec

- Registro de buenas acciones.
- Historial de puntos.
- Canje o reinicio de recompensas.
- Navegación entre páginas.

Cada uno de esos puntos va en su propio spec.
