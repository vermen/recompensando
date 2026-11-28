# SPEC 03 — Página de inicio de sesión de Familia Ayala

> **Estado:** Approved
> **Dependencias:** SPEC 02
> **Fecha:** 2026-11-28
> **Objetivo:** Crear `/login.html` como página de inicio de sesión con la
> disposición de dos columnas de `references/login.dc.html`, identidad visual
> de Familia Ayala, campos email y contraseña, validación HTML básica y
> navegación inmediata a `/`.

## Por qué existe este spec

`references/login.dc.html` aporta solo la disposición: panel de marca a la
izquierda y formulario centrado a la derecha. No se copian sus colores claros,
sus tipografías Fredoka/Nunito ni el selector de rol. La identidad oscura y
dorada del SPEC 02 manda. La autenticación real queda para un spec posterior
con Supabase.

## Alcance

**Incluye:**

- Segundo entry `login.html` con `src/login.tsx`: Vite multipágina, sin router.
- `src/components/ui/input.tsx` generado por shadcn, usando `cn`.
- `src/components/features/Login.tsx`: dos columnas, panel izquierdo con el
  copy acordado, campos EMAIL y CONTRASEÑA, dos enlaces visuales y botón
  «Iniciar sesión». Sin selector de rol.
- Validación HTML nativa (`required`, `type="email"`). Envío válido →
  navegación inmediata a `/?login=ok`.
- `Home.tsx` lee el query param `login=ok` y muestra «Sesión iniciada (demo)».
- Diseño responsive: paneles apilados por debajo de 768 px, sin scroll
  horizontal; `prefers-reduced-motion`.
- Evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Selector «Personal / Familia» del HTML de referencia.
- Backend, Supabase, credenciales reales y persistencia.
- Recuperación de contraseña y activación de cuenta funcionales.
- Router, canje de recompensas y cambio de la home como página por defecto.
- Colores claros, tipografías e iconos de OpenDayCare.

## Modelo de datos

No se introduce ninguna estructura persistente. El formulario usa estado local
en `src/components/features/Login.tsx`:

```ts
type LoginState = { email: string; password: string }
```

El mensaje de la home no se guarda: viaja en la URL como `?login=ok`. Sin ese
parámetro, la home se muestra igual que hoy.

## Plan de implementación

1. Crear `login.html` y `src/login.tsx` siguiendo el patrón de
   `index.html`/`main.tsx`, y registrar ambos entries en `vite.config.ts`
   mediante `build.rollupOptions.input`. Verificar que `npm run dev` sirve
   `/login.html` y que `npm run build` genera `dist/login.html` además de
   `dist/index.html`.
2. Generar `src/components/ui/input.tsx` con la CLI de shadcn y verificar que
   importa `cn` de `@/lib/utils`. Verificar `npm run build`.
3. Crear `src/components/features/Login.tsx` con el esqueleto de dos columnas
   usando `bg-ink`, `text-gold` y `/images/familia-backdrop.png`. Verificar
   que `/login.html` carga sin errores en consola.
4. Completar el panel izquierdo con el icono de casa, el título «El día de
   cada familia, compartido en un solo lugar.», el subtítulo «Publicá logros,
   gestioná puntos y manteni a la familia cerca, desde una sola pantalla.» y
   el pie «Familia Ayala · Puntos • Recompensas • Hábitos • Convivencia».
5. Completar el panel derecho: título «Iniciar sesión», subtítulo «Ingresá
   para ver el día de hoy.», etiquetas EMAIL y CONTRASEÑA, los dos inputs,
   los enlaces «¿Olvidaste tu contraseña?» y «Activá tu cuenta» y el botón
   «Iniciar sesión». Verificar con snapshot que no aparece selector de rol.
6. Cablear el formulario: `required` en ambos campos, `type="email"` en el
   primero y `onSubmit` que navega a `/?login=ok`. Verificar que un email
   inválido bloquea el envío y que un envío válido navega de inmediato.
7. Modificar `Home.tsx` para detectar `?login=ok` y mostrar el banner
   «Sesión iniciada (demo)». Verificar que `/` sin el parámetro no lo muestra.
8. Ajustar el apilado por debajo de 768 px y conservar
   `prefers-reduced-motion`. Verificar 375 / 768 / 1200 px sin scroll
   horizontal.
9. Ejecutar `npm run lint`, `npm run build` y guardar capturas, snapshots y
   logs de Playwright en `.playwright-mcp/`.

## Criterios de aceptación

- [ ] `/login.html` se sirve sin errores en consola.
- [ ] `npm run build` genera `dist/index.html` y `dist/login.html`.
- [ ] A 1200 px la pantalla tiene dos columnas: marca a la izquierda,
      formulario centrado a la derecha.
- [ ] El panel izquierdo usa los tokens de Familia Ayala (`bg-ink`,
      `text-gold`) y no contiene el coral `#F2937A` ni las fuentes
      Fredoka/Nunito de la referencia.
- [ ] No aparece el selector «Personal / Familia» ni ningún control de rol.
- [ ] El formulario tiene exactamente dos campos: email (`type="email"`,
      `required`) y contraseña (`type="password"`, `required`).
- [ ] Los enlaces «¿Olvidaste tu contraseña?» y «Activá tu cuenta» son
      visibles y no ejecutan ninguna acción real.
- [ ] Enviar con un email inválido no navega y muestra la validación nativa.
- [ ] Enviar con datos válidos navega a `/?login=ok` inmediatamente.
- [ ] La home muestra «Sesión iniciada (demo)» cuando se abre con
      `/?login=ok`.
- [ ] La home abierta como `/` no muestra ese mensaje.
- [ ] El formulario no escribe en `localStorage` ni en `sessionStorage`.
- [ ] Por debajo de 768 px los paneles se apilan y no hay scroll horizontal
      a 375 px.
- [ ] `prefers-reduced-motion: reduce` anula las transiciones.
- [ ] `src/components/ui/input.tsx` importa y usa `cn`.
- [ ] `npm run lint` termina con código 0.
- [ ] `npm run build` termina con código 0.
- [ ] Las capturas, snapshots y logs de Playwright están dentro de
      `.playwright-mcp/`.

## Decisiones

- **Sí:** segundo entry `login.html`. No hay router y la home queda intacta.
- **Sí:** el HTML de referencia solo fija la disposición; la identidad visual
  la dicta el SPEC 02.
- **Sí:** el copy propuesto para el panel izquierdo, aprobado por el usuario.
- **Sí:** componente `input` de shadcn, por consistencia con `button`,
  `card`, `dialog` y `progress`.
- **Sí:** validación HTML nativa, sin librerías de formularios.
- **Sí:** navegación inmediata y mensaje en la home vía query param, sin
  backend ni almacenamiento.
- **No:** selector de rol, aunque aparece en el HTML de referencia.
- **No:** colores, tipografías ni iconos de OpenDayCare.
- **No:** Supabase, credenciales reales ni recuperación/activación
  funcionales en este spec.
- **No:** router ni cambio de la home como página inicial.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Vite genere solo `index.html` | Registrar el segundo input en `rollupOptions` y verificar `dist/`. |
| El mensaje quede «pegado» en la home | Usar query param, no almacenamiento; al recargar `/` desaparece. |
| Confusión entre «idéntica» e «identidad FA» | Los criterios separan explícitamente disposición de colores. |
| La CLI de shadcn sobrescriba estilos | Revisar el diff y conservar los tokens del SPEC 02. |

## Lo que **no** está en este spec

- Autenticación real ni integración con Supabase: va en su propio spec.
- Selector de rol.
- Colores claros y tipografías de la referencia.
- Router, backend, persistencia ni canje de recompensas.

Cada uno de esos puntos, si se implementa, va en su propio spec.
