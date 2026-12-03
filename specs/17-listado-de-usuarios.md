# SPEC 17 — Listado de usuarios

> **Estado:** Implemented  
> **Dependencias:** SPEC 07, SPEC 08, SPEC 09, SPEC 12  
> **Fecha:** 2026-12-02  
> **Objetivo:** Permitir que un administrador consulte en «Usuarios» las cuentas `admin` y `member` y su vínculo con los participantes.

## Alcance

**Incluye:**

- Reemplazar la pantalla provisional `/usuarios` por un listado de solo lectura con correo de acceso, rol y participante vinculado.
- Mostrar «Sin vincular» si no hay participante y «Dado de baja» si el perfil vinculado está inactivo. Una baja de participante no equivale a una baja de la cuenta.
- Proteger tanto la ruta como la consulta de datos. Mostrar estados de carga, lista vacía y error con opción de reintentar.

**Fuera de alcance:** crear cuentas, enviar invitaciones, vincular perfiles o cambiar roles desde la app. Esas tareas siguen en Supabase.

## Modelo de datos

- Sin tablas nuevas. El listado parte de `public.user_roles` con rol `admin` o `member`, toma el correo de `auth.users` y consulta el vínculo opcional `participants.auth_user_id`. Una cuenta sin rol queda fuera del listado.
- RPC `public.list_app_users()` de solo lectura. Devuelve `auth_user_id`, `email`, `role`, `participant_id`, `participant_name` y `participant_active`. Correo y campos del vínculo pueden ser nulos.
- La RPC pública usa `security invoker`. El acceso privilegiado a `auth.users` queda en una función de esquema privado no expuesto, con `search_path` fijo y comprobación del rol `admin` a partir de `auth.uid()`. Revocar la ejecución predeterminada de ambas funciones y otorgar solo los permisos necesarios. Nunca exponer `auth.users` por la API ni usar claves privilegiadas en el frontend.

## Plan de implementación

1. Inspeccionar el esquema y añadir una migración para la RPC y su función privada. Reflejarla en `supabase/schema.sql`.
2. Crear `src/lib/appUserRepository.ts` para consultar la RPC y tipar su resultado.
3. Crear `src/components/features/users/UsersPage.tsx` con el listado y sus estados. En `src/router.tsx`, usar `RequireAdmin` para `/usuarios`.

## Criterios de aceptación

- [x] Un `admin` ve cuentas de ambos roles con su correo de acceso y vínculo, ordenadas por correo. No aparecen cuentas sin rol.
- [x] Los estados «Sin vincular» y «Dado de baja» se distinguen y no se confunden con el rol de acceso.
- [x] Un `member` no ve el enlace, no puede abrir `/usuarios` por URL directa y no puede obtener el listado llamando a la RPC. Una sesión anónima tampoco obtiene datos.
- [x] Solo se devuelven los campos previstos. No se exponen metadatos de autenticación ni claves privilegiadas.
- [x] El listado no permite altas, invitaciones, edición, vinculación ni cambios de rol.
- [x] `npm run lint` y `npm run build` pasan. Se verifica con sesiones `admin`, `member` y sin sesión.

## Evidencia de verificación

- `npm run lint` y `npm run build` pasaron.
- La prueba local de la migración confirmó el orden por correo, la exclusión de cuentas sin rol, los vínculos nulos y los perfiles inactivos. Las pruebas del repositorio cubrieron respuesta vacía, cancelación y acceso denegado.
- Migración `20261202235048_list_app_users` aplicada en Supabase. Una prueba SQL de solo lectura verificó que `admin` obtiene el listado y que se deniega a `member` y `anon`. La API devolvió HTTP 401 al invocarla sin sesión.
- El usuario confirmó que, en el navegador con su sesión `admin`, vio su cuenta y la de tester en «Usuarios».
- El usuario confirmó que `/usuarios` redirige a Inicio como `member` y al login sin sesión. La revisión de `nav-items.ts` y `Sidebar.tsx` confirma que el enlace está reservado a `admin`.
- `UsersPage.tsx` muestra el estado del perfil vinculado en la columna «Participante», separado del rol de acceso.

## Decisiones

- **Sí:** separar las cuentas de acceso de los perfiles que reciben puntos; un participante puede existir sin cuenta.
- **No:** usar el correo del participante como identidad de acceso ni abrir la lectura de toda la tabla `user_roles` a los miembros.

## Lo que **no** está en este spec

- Invitaciones, gestión de cuentas, edición de roles o vínculos y selección de perfiles en «Mis Puntos».
