# SPEC 05 — Familiares y amigos: registro invitado y puntos

> **Estado:** Implemented
> **Dependencias:** SPEC 02, SPEC 03, SPEC 04
> **Fecha:** 2026-11-29
> **Objetivo:** Permitir que familiares y amigos se registren desde la home con un código de invitación y participen en la grilla y en el sistema de puntos por buenas acciones.

## Por qué existe este spec

La app solo contemplaba al núcleo familiar. Los primos y los amigos también
deben poder sumarse y ganar puntos. La etiqueta acordada es «familiares y
amigos»: «familiares» excluye a los amigos, «amigos» excluye a los primos y
términos como «círculo» o «aliados» fueron descartados.

Los datos que faltaban para el alta, además de nombre, frase y fecha de
nacimiento, son el tipo de participante, el parentesco, el correo y quién
invitó. Supabase se modela en este spec pero no se conecta todavía.

## Alcance

**Incluye:**

- Botón «Unirme con invitación» en la cabecera de la home que abre un modal.
- Modal con formulario: nombre, frase o descripción, fecha de nacimiento,
  tipo («familiar» o «amigo»), parentesco en texto libre, correo y código de
  invitación.
- Fecha de nacimiento con `<input type="date">`, `max` igual al día actual y
  validación nativa.
- Código de invitación mock `7K4P9`, reutilizable como `7 K 4 P 9` de la
  activación del SPEC 04. Código inválido → mensaje de error y sin alta.
- Participantes registrados en la grilla con `role` derivado del tipo
  («Familiar» o «Amigo»), avatar con iniciales y `points` iniciales en 0.
- Los nuevos participantes usan el mismo catálogo `goodActions` y el panel
  «Agregar Puntos» que ya existe para la familia nuclear.
- Persistencia en `localStorage` con clave `recompensando:participantes:v1`,
  hidratación al cargar y fallback en memoria si el almacenamiento falla.
- Dos participantes sembrados para verificación visual: un familiar (primo)
  y un amigo, ambos con 0 puntos.
- Esquema de Supabase documentado en `supabase/schema.sql`: enum de tipo,
  tabla de participantes y columna `invited_by` autorreferenciada. Sin
  ejecución, conexión ni autenticación real.
- Evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Supabase real, tablas ejecutadas, RLS, Auth y envío real de invitaciones.
- Subida de fotos o URLs de avatar.
- Edición, borrado y desactivación de participantes.
- Autorización: quién puede asignar puntos o registrar a otros.
- Catálogo de buenas acciones distinto para familiares y amigos.
- Canje de recompensas y cambios en el sistema de puntos de la familia
  nuclear.
- Códigos de invitación por persona.

## Modelo de datos

`src/types/family.ts` amplía `Member` y añade la entrada del formulario:

```ts
type ParticipantType = 'nuclear' | 'familiar' | 'amigo'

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
}

type RegistrationInput = {
  name: string
  trait: string
  birthDate: string
  type: 'familiar' | 'amigo'
  relationship: string
  email: string
  code: string
}
```

Los seis miembros actuales pasan a `type: 'nuclear'`; el resto de campos
nuevos quedan vacíos. Los participantes nuevos se crean con `role` igual a
«Familiar» o «Amigo», `avatar: ''` (iniciales) y `points: 0`.

`supabase/schema.sql` documenta la tabla futura:

```sql
create type participant_type as enum ('nuclear', 'familiar', 'amigo');

create table participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  trait text not null,
  avatar text,
  points integer not null default 0,
  type participant_type not null default 'nuclear',
  birth_date date,
  relationship text,
  email text unique,
  invited_by uuid references participants(id),
  created_at timestamptz not null default now()
);
```

Clave de almacenamiento: `recompensando:participantes:v1`. Solo se guardan
los participantes agregados; las semillas viven en el código.

## Plan de implementación

1. Ampliar `src/types/family.ts` con `ParticipantType`, los campos nuevos de
   `Member` y `RegistrationInput`. Verificar que `npm run build` siga en 0.
2. Crear `supabase/schema.sql` con el enum y la tabla documentados. Archivo
   solo de referencia; no se ejecuta.
3. Crear `src/data/participants.ts` con `invitationCode = '7K4P9'` y los dos
   participantes sembrados. Añadir `type: 'nuclear'` a los seis miembros de
   `src/data/family.ts`.
4. Crear `src/lib/participantStorage.ts` con `loadParticipants()` y
   `saveParticipants()`, clave `recompensando:participantes:v1` y fallback
   en memoria.
5. Extender `src/hooks/useFamilyView.ts` con la lista combinada de
   participantes y `addParticipant(input)`, que valida el código, genera el
   `id`, deriva `role` del tipo, fija `avatar: ''` y `points: 0`, y persiste.
6. Adaptar `src/components/features/MemberCard.tsx` para mostrar iniciales
   cuando `avatar` esté vacío.
7. Crear `src/components/features/ParticipantDialog.tsx` con el modal
   (`Dialog` de `src/components/ui/dialog.tsx`), los siete campos, el estado
   de error del código y el envío que llama a `addParticipant`.
8. Modificar `src/components/features/Home.tsx`: botón «Unirme con
   invitación», uso de la lista del hook y fecha de nacimiento en el panel
   «Mis Puntos».
9. Verificar en navegador: registro válido e inválido, recarga, asignación
   de puntos, responsive a 375/768/1200 px, reduced-motion y consola sin
   errores.
10. Guardar capturas, snapshots y logs en `.playwright-mcp/` y ejecutar
    `npm run lint` y `npm run build`.

## Criterios de aceptación

- [ ] `/` muestra la home sin errores en consola.
- [ ] El botón «Unirme con invitación» abre el modal.
- [ ] El modal contiene nombre, frase, fecha, tipo, parentesco, correo y
      código.
- [ ] La fecha usa `<input type="date">` con `max` igual al día actual.
- [ ] Un código incorrecto muestra error y no agrega al participante.
- [ ] El código `7 K 4 P 9` permite registrar a un familiar o a un amigo.
- [ ] El participante aparece en la grilla con «Familiar» o «Amigo» como
      `role`, avatar con iniciales y 0 puntos.
- [ ] El participante puede recibir puntos con las buenas acciones actuales.
- [ ] Tras recargar, el participante y sus puntos siguen presentes.
- [ ] Las dos semillas (un familiar y un amigo) aparecen en la grilla.
- [ ] `supabase/schema.sql` define el enum, la tabla e `invited_by`.
- [ ] No hay conexión, Auth ni RLS de Supabase en el código.
- [ ] No se escribe en `sessionStorage`; solo en
      `recompensando:participantes:v1`.
- [ ] Por debajo de 768 px el modal y la grilla no generan scroll horizontal
      a 375 px.
- [ ] `prefers-reduced-motion: reduce` anula las transiciones.
- [ ] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Capturas, snapshots y logs de Playwright están en `.playwright-mcp/`.

## Decisiones

- **Sí:** «familiares y amigos» como etiqueta visible y `tipo`
  `nuclear | familiar | amigo` en la BD.
- **Sí:** autoregistro con código desde un modal en la home.
- **Sí:** localStorage versionado; Supabase queda documentado, sin conectar.
- **Sí:** avatar con iniciales, `role` derivado del tipo y parentesco en
  texto libre.
- **Sí:** mismas buenas acciones para todos los participantes.
- **No:** «Círculo», «Circulares», «Aliados» ni «familia extendida»: no
  cubrían primos y amigos a la vez o sonaban comerciales.
- **No:** Supabase real, Auth, fotos, edición/borrado, permisos ni catálogo
  propio de acciones en esta spec.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| `localStorage` deshabilitado o lleno | Fallback en memoria; la app sigue funcionando sin persistencia. |
| Cambio de esquema en el futuro | Clave con sufijo `:v1` y campos nuevos opcionales. |
| Código mock compartido permite cualquier alta | Es una demo; las invitaciones reales llegan con Supabase en otro spec. |
| `role` y `trait` se confunden | `role` es la categoría; `trait` es la frase libre del formulario. |

## Lo que **no** está en este spec

- Supabase, Auth, RLS ni invitaciones reales.
- Subida de imágenes, edición o borrado de participantes.
- Permisos para asignar puntos.
- Acciones, recompensas o reglas de puntos nuevas.

Cada uno de esos puntos, si se implementa, va en su propio spec.
