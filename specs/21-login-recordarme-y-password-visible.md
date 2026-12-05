# SPEC 21 — Recordarme funcional y contraseña visible en el login

> **Estado:** Implemented
> **Dependencias:** SPEC 03, SPEC 09
> **Fecha:** 2026-12-04
> **Objetivo:** Quitar del login el pie de invitación y el enlace de recuperación de contraseña, habilitar el ojo para mostrar/ocultar la contraseña y hacer que «Recordarme» controle dónde se persiste la sesión de Supabase, sin tocar el backend.

## Alcance

**Incluye:**

- Eliminar el pie «¿Te invitó la Recompensando? Activá tu cuenta». La ruta `/activar-cuenta` sigue existiendo.
- Eliminar el enlace «¿Olvidaste tu contraseña?».
- El icono de ojo alterna `password` / `text` con `aria-label` y cambia a `EyeOff` cuando la contraseña es visible.
- «Recordarme» marcado (por defecto) persiste la sesión en `localStorage`; desmarcado la guarda en `sessionStorage`.
- Un adaptador de storage en `src/lib/supabase.ts` decide el destino en cada lectura/escritura, así que la elección se aplica al iniciar sesión sin recrear el cliente.
- Al cambiar la preferencia se limpian las claves `sb-*` del storage inactivo para evitar sesiones obsoletas.
- El cierre de sesión limpia ambos storages.

**Fuera de alcance:** cambios de backend, recuperación de contraseña funcional, cambios en `/activar-cuenta`, recordar la contraseña en texto plano y persistencia por usuario.

## Modelo de datos

No hay cambios en Supabase. En el navegador se agrega una sola clave:

```ts
localStorage['recompensando:remember'] = 'true' | 'false'
```

La sesión de Supabase vive en `localStorage` cuando el valor no es `'false'` y en `sessionStorage` cuando es `'false'`.

## Plan de implementación

1. En `src/lib/supabase.ts`, añadir `setRememberPreference(remember)` y un adaptador `{ getItem, setItem, removeItem }` que delega en `localStorage` o `sessionStorage`.
2. Pasar el adaptador como `auth.storage` del cliente.
3. En `Login.tsx`, añadir los estados `showPassword` y `remember`, alternar el `type` del input y convertir el ojo en un `button` accesible.
4. Persistir la preferencia antes de `signInWithPassword`.
5. Quitar el pie de invitación (y el import de `Link`) y el enlace de recuperación.
6. Verificar con `npm run build` y `npm run lint`.

## Criterios de aceptación

- [x] El login no muestra «¿Te invitó la Recompensando? Activá tu cuenta».
- [x] El login no muestra «¿Olvidaste tu contraseña?».
- [x] El ojo muestra la contraseña en texto y vuelve a ocultarla al pulsar de nuevo.
- [x] El botón del ojo tiene `aria-label` «Mostrar contraseña» / «Ocultar contraseña» y no envía el formulario.
- [x] Con «Recordarme» marcado, la sesión sobrevive al cerrar el navegador (`localStorage`).
- [x] Con «Recordarme» desmarcado, la sesión se pierde al cerrar el navegador (`sessionStorage`).
- [x] No se requieren cambios en Supabase ni en el backend.
- [x] `npm run build` y `npm run lint` pasan.

## Decisiones

- **Sí:** implementar «Recordarme» con un adaptador de storage. Supabase no expone un flag por login; la persistencia se controla desde el cliente.
- **Sí:** recordar por defecto. Es el comportamiento actual y el que espera la familia.
- **Sí:** limpiar las claves `sb-*` del storage inactivo al cambiar la preferencia, para no reutilizar tokens viejos.
- **No:** guardar la contraseña. El navegador la ofrece vía `autoComplete="current-password"`.
- **No:** eliminar la ruta `/activar-cuenta`; solo se quita su enlace desde el login.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Tokens obsoletos en el storage inactivo | Limpiar las claves `sb-*` al cambiar la preferencia. |
| La sesión se pierde al cerrar el navegador si el usuario desmarca sin querer | Casilla marcada por defecto. |
| El ojo dentro del pill rompe el layout | Mantener el botón en el flujo flex con `shrink-0`. |
