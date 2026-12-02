# SPEC 16 — Fotos de participantes

> **Estado:** Approved
> **Dependencias:** SPEC 07, SPEC 08, SPEC 14, SPEC 15  
> **Fecha:** 2026-12-02  
> **Objetivo:** Permitir que un administrador suba, reemplace o quite la foto de un participante desde su formulario, sin hacer públicas las fotos nuevas.

## Alcance

**Incluye:**

- Campo opcional «Foto» en «Nuevo participante» y «Editar participante», con vista previa antes de guardar.
- Aceptar JPEG, PNG y WebP de hasta 5 MB. Reducir la imagen en el navegador a un máximo de 512 px en su lado más largo y recodificarla antes de subirla, sin conservar los metadatos originales.
- Mostrar la foto en la tarjeta y en los paneles de acciones y reporte, para administradores y miembros que tengan acceso al participante. Si no hay foto o falla su carga, mostrar el avatar por defecto.
- Mostrar errores de formato, tamaño, procesamiento o guardado sin perder los demás datos del formulario. Cancelar no sube ni borra archivos.
- Al editar, conservar la foto si no se cambia. Permitir reemplazarla o quitarla y volver al avatar por defecto.

**Fuera de alcance:**

- Crear cuentas de acceso, asignar roles, vincular usuarios a participantes o personalizar «Mis Puntos».
- Cambiar el filtro de bajas, invitar usuarios o permitir que un `member` edite su propia foto.
- Editor de recorte, enlaces públicos y migración de las imágenes existentes en `/photos/`.

## Modelo de datos

- Bucket privado `participant-avatars`. Solo `admin` puede subir y eliminar archivos. El bucket acepta únicamente imágenes WebP procesadas de hasta 1 MB.
- `public.participants.avatar_path` (`text`, nullable) contiene la ruta del objeto, no una URL. Cada versión usa un nombre aleatorio `<uuid>.webp` para no sobrescribir una foto que aún se esté usando.
- `avatar_url` conserva la compatibilidad con las imágenes existentes. Una foto privada tiene prioridad. «Quitar foto» limpia la referencia privada y la antigua, si existe, sin eliminar archivos estáticos del repositorio.
- `admin` puede leer los objetos del bucket. Un `member` solo puede leer fotos referenciadas por participantes activos que puede consultar; una sesión anónima no puede leer ni escribir. Usar descargas autenticadas, no enlaces públicos.
- Dar de baja a un participante conserva su foto; no la borra del bucket.

## Plan de implementación

1. Inspeccionar el esquema y añadir una migración para el bucket, sus políticas y `avatar_path`. Actualizar `supabase/schema.sql` sin modificar migraciones aplicadas.
2. Crear `src/lib/participantAvatarRepository.ts` para subir, descargar y borrar fotos. Extender `src/lib/participantRepository.ts` para leer y persistir `avatar_path`.
3. Añadir selector, vista previa, validación y reducción de imagen en `src/components/features/participants/ParticipantFormDialog.tsx`. El formulario sigue admitiendo alta y edición sin foto.
4. Integrar el guardado en `src/components/features/Home.tsx`. Subir el archivo nuevo antes de guardar su referencia. Si la escritura se rechaza, intentar limpiar el archivo nuevo sin tocar el anterior. Al reemplazar o quitar, borrar el archivo anterior solo después de confirmar el cambio en la base de datos.
5. Reutilizar un componente de avatar en `MemberCard.tsx`, `ActionsPanel.tsx` y `PointsReport.tsx` para mostrar descargas autenticadas, conservar las imágenes antiguas y aplicar el mismo avatar por defecto. Liberar las URLs locales cuando dejen de usarse.

## Criterios de aceptación

- [ ] Un `admin` puede crear un participante con o sin foto. Una foto válida tiene vista previa y sigue apareciendo al volver a iniciar sesión.
- [ ] Al cancelar la selección o cerrar sin guardar, no se escribe en Storage ni se cambia la foto actual.
- [ ] Se rechazan archivos mayores de 5 MB, tipos no admitidos y archivos que no se puedan decodificar. El formulario conserva los otros campos e indica el motivo.
- [ ] Los archivos nuevos se guardan como WebP sin los metadatos originales, con lado mayor de hasta 512 px y tamaño de hasta 1 MB.
- [ ] Editar otros campos conserva la foto. Reemplazarla muestra la nueva y quitarla muestra el avatar por defecto.
- [ ] Si falla la subida o se rechaza el guardado en la base de datos, la foto anterior sigue disponible y se puede reintentar.
- [ ] Las fotos aparecen en la tarjeta y los paneles autorizados. Si una descarga falla, aparece el avatar por defecto sin impedir consultar puntos.
- [ ] Un `member` puede descargar una foto autorizada pero no subir ni borrar archivos. Una sesión anónima no puede descargar fotos privadas.
- [ ] Las imágenes existentes siguen visibles salvo que un `admin` las sustituya o quite. Una baja lógica no borra la foto.
- [ ] `npm run lint` y `npm run build` pasan. La prueba de navegador cubre `admin` y `member` con fotos de prueba no personales y evidencia en `.playwright-mcp/`.

## Evidencia de verificación

- Migración `20261202222632_participant_avatars` aplicada en Supabase. Se verificaron `participants.avatar_path`, el bucket privado `participant-avatars`, el límite de 1 MiB, el tipo WebP y las tres políticas de acceso.
- Supabase Storage rechazó una subida sin sesión usando la clave publicable. También rechazó la descarga de una foto existente por las rutas pública y autenticada al solicitarla sin credenciales.
- Prueba manual confirmada por el usuario: `admin` subió, guardó y reemplazó fotos; en una sesión distinta, `tester` (`member`) pudo verlas sin controles para cambiarlas. Esto no sustituye la prueba directa de escritura y borrado con permisos de `member`.
- `npm run lint`, `npm run build` y ocho escenarios simulados de guardado pasaron.

## Decisiones

- **Sí:** fotos opcionales, administradas desde el mismo formulario del participante.
- **Sí:** bucket privado y descarga con sesión para evitar publicar fotos familiares.
- **Sí:** reducir las imágenes en el cliente para limitar almacenamiento y descargas.
- **No:** guardar imágenes o enlaces temporales en la base de datos; solo se guarda la ruta interna.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Storage y la base de datos no comparten transacción | Conservar la foto anterior hasta confirmar el cambio. Si el resultado de la escritura es ambiguo, comprobar la referencia antes de borrar. Registrar fallos de limpieza sin incluir datos personales. |
| La recodificación falla en el dispositivo | Mostrar un error y permitir elegir otro archivo o guardar sin cambiar la foto. |

## Lo que **no** está en este spec

- Cuentas `member`, permisos individuales de puntos, invitaciones y cambios en el filtro de bajas.
- Migrar las fotos estáticas anteriores ni ofrecer enlaces públicos a las fotos nuevas.
