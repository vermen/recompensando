# SPEC 03 — Página de inicio de sesión (plantilla cinematográfica)

> **Estado:** Approved
> **Dependencias:** SPEC 02
> **Fecha:** 2026-11-28
> **Objetivo:** Convertir `/login.html` en una réplica visual de
> `references/plantilla-login.png`: panel izquierdo cinematográfico de
> Familia Ayala y panel derecho con tarjeta de acceso, conservando solo
> correo y contraseña, la validación HTML y la navegación a `/?login=ok`.

## Por qué existe este spec

Corrección de referencia del 2026-11-28. Se descarta
`references/login.dc.html` (interfaz coral de guardería) porque no era la
plantilla pretendida. La referencia correcta es
`references/plantilla-login.png`, coherente con la identidad oscura y dorada
del SPEC 02. La autenticación real queda para un spec posterior con
Supabase.

## Alcance

**Incluye:**

- Panel izquierdo: fondo cinematográfico, icono de casa dorado con familia,
  título «Familia Ayala» con «Ayala» dorado, separador con
  «RECOMPENSAS EN FAMILIA», eslogan en cursiva «Pequeñas acciones, grandes
  recompensas, en un hogar que crece en unidad» y tres bloques inferiores:
  «Motiva buenos hábitos», «Reconoce el esfuerzo» y «Fortalece la
  convivencia», separados por líneas doradas.
- Panel derecho: fondo azul marino, divisor vertical dorado y tarjeta
  redondeada con borde azul/acero y brillo dorado arriba y abajo.
- Contenido de la tarjeta: «Bienvenido», «Inicia sesión en tu plataforma
  familiar», línea dorada corta, campo de correo con icono de sobre, campo
  de contraseña con icono de candado y ojo, fila con casilla «Recordarme» y
  enlace «¿Olvidaste tu contraseña?», botón dorado «Iniciar Sesión» con
  icono de acceso, el pie «¿Te invitó la guardería? Activá tu cuenta» como
  texto visual sin destino y línea de montañas en la base.
- Fuentes: sans bold para títulos y serif italic para el eslogan, cargadas
  desde Google Fonts.
- Diferenciador vertical dorado entre ambos paneles.
- Dos únicos campos: correo (`type="email"`, `required`) y contraseña
  (`type="password"`, `required`). Sin selector de rol.
- Validación HTML nativa y navegación a `/?login=ok` con el banner
  «Sesión iniciada (demo)» en la home.
- Diseño responsive apilado por debajo de 768 px, sin scroll horizontal, y
  `prefers-reduced-motion`.
- Evidencia de Playwright confinada en `.playwright-mcp/`.

**Fuera de alcance (para specs futuros):**

- Selector «Personal / Familia»: no aparece en la plantilla correcta y
  sigue excluido por decisión propia.
- Backend, Supabase, credenciales reales y persistencia del casillero
  «Recordarme».
- Recuperación de contraseña y activación de cuenta funcionales.
- Router, canje de recompensas y cambios en la home distintos del banner.

## Modelo de datos

No se introduce ninguna estructura persistente. El formulario usa estado local
en `src/components/features/Login.tsx`:

```ts
type LoginState = { email: string; password: string }
```

El mensaje de la home viaja en la URL como `?login=ok`. Sin ese parámetro, la
home se muestra igual que hoy. «Recordarme» es solo visual: no guarda nada.

## Plan de implementación

1. Sustituir los enlaces de fuentes en `login.html` por Montserrat (títulos)
   y Playfair Display (eslogan italic). Verificar que `/login.html` carga.
2. Reescribir los estilos `.login-page` en `src/index.css`: grid 1fr 1fr,
   fondo oscuro, divisor dorado, panel izquierdo con
   `/images/familia-backdrop.png` y degradado, panel derecho azul marino,
   tarjeta con borde azul y glow dorado, y media query <768 px. Verificar
   que la home no cambia.
3. Reconstruir el panel izquierdo en `Login.tsx`: icono de casa con familia,
   título, separador, eslogan cursiva y tres bloques con iconos (estrella,
   barras, corazón).
4. Reconstruir el panel derecho: tarjeta, «Bienvenido», subtítulo, línea
   dorada, dos campos con iconos, «Recordarme», enlace de contraseña, botón
   dorado y línea de montañas inferior. Sin selector de rol.
5. Conservar `required`, `type="email"`, `onSubmit` y la navegación a
   `/?login=ok`. Verificar inválido/ vålido.
6. Verificar apilado a 375 px, dos columnas a 768 y 1200 px, sin scroll
   horizontal, y `prefers-reduced-motion`.
7. Ejecutar `npm run lint`, `npm run build` y guardar evidencia de Playwright
   en `.playwright-mcp/`.

## Criterios de aceptación

- [ ] `/login.html` se sirve sin errores en consola.
- [ ] Montserrat y Playfair Display se solicitan a Google Fonts.
- [ ] La pantalla se divide en dos columnas con divisor dorado vertical.
- [ ] El panel izquierdo usa `/images/familia-backdrop.png` con degradado
      oscuro y muestra el icono de casa dorado con familia.
- [ ] El título dice «Familia Ayala», con «Ayala» en dorado.
- [ ] El separador dice «RECOMPENSAS EN FAMILIA» con líneas doradas.
- [ ] El eslogan dice «Pequeñas acciones, grandes recompensas, en un hogar
      que crece en unidad» en cursiva, con «unidad» en dorado.
- [ ] Los tres bloques inferiores dicen «Motiva buenos hábitos», «Reconoce
      el esfuerzo» y «Fortalece la convivencia», con iconos y separadores
      dorados.
- [ ] El panel derecho es azul marino y la tarjeta tiene borde azul/acero y
      brillo dorado superior e inferior.
- [ ] La tarjeta muestra «Bienvenido» e «Inicia sesión en tu plataforma
      familiar».
- [ ] Hay exactamente dos campos: correo con icono de sobre y contraseña con
      candado e icono de ojo. Sin selector de rol.
- [ ] La fila inferior del formulario muestra «Recordarme» y
      «¿Olvidaste tu contraseña?» en dorado.
- [ ] El botón dice «Iniciar Sesión», es dorado, lleva icono de acceso y
      conserva la línea de montañas decorativa bajo él.
- [ ] Bajo el botón aparece «¿Te invitó la guardería? Activá tu cuenta» con
      «Activá tu cuenta» en dorado y negrita, sin `href` navegable.
- [ ] Enviar con un correo inválido no navega y muestra la validación nativa.
- [ ] Enviar con datos válidos navega a `/?login=ok` inmediatamente.
- [ ] La home muestra «Sesión iniciada (demo)» con `?login=ok` y no lo
      muestra sin el parámetro.
- [ ] El formulario no escribe en `localStorage` ni en `sessionStorage`.
- [ ] Por debajo de 768 px los paneles se apilan y no hay scroll horizontal
      a 375 px.
- [ ] `prefers-reduced-motion: reduce` anula las transiciones.
- [ ] `npm run lint` y `npm run build` terminan con código 0.
- [ ] Las capturas y logs de Playwright están dentro de `.playwright-mcp/`.

## Decisiones

- **Sí:** la referencia correcta es `plantilla-login.png`; se descarta
  `login.dc.html`.
- **Sí:** reconstruir los elementos como HTML/CSS real, no pegar la imagen
  completa como fondo.
- **Sí:** reutilizar `/images/familia-backdrop.png` como fondo del panel
  izquierdo porque no existe un recorte independiente de la foto familiar.
- **No:** selector de rol, aunque la referencia descartada lo tuviera.
- **Sí:** «Recordarme» es solo visual, sin persistencia.
- **Sí:** conservar validación nativa y navegación a `/?login=ok`.
- **Sí:** mostrar «¿Te invitó la guardería? Activá tu cuenta» como texto
  visual, sin destino, hasta que exista una página de activación.
- **No:** backend, credenciales reales ni recuperación/activación
  funcionales.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| La foto de la plantilla no existe como asset suelto | Reutilizar el backdrop existente y avisar al usuario si quiere el recorte exacto. |
| Fuentes Google no disponibles sin red | Pilas `system-ui` y `Georgia, serif` como fallback. |
| Estilos claros de la referencia antigua queden residuales | Revisar que `.login-page` sea la única fuente de estilos del login. |
| La tarjeta se desborde en móvil | `max-w` y padding reducidos por debajo de 768 px. |

## Lo que **no** está en este spec

- Autenticación real ni integración con Supabase: va en su propio spec.
- Selector de rol ni persistencia de «Recordarme».
- Backend, router ni canje de recompensas.
- Modificaciones de la home salvo el banner «Sesión iniciada (demo)».

Cada uno de esos puntos, si se implementa, va en su propio spec.
