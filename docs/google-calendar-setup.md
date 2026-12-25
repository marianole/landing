# Conectar la agenda con Google Calendar

La agenda de la sección Contacto muestra los horarios en los que **las dos personas del equipo** están libres. Cuando alguien reserva, crea la charla en el calendario de la cuenta conectada, con un enlace de Meet, y le manda la invitación por email a esa persona y al grupo del equipo (el email de contacto de la web).

La cuenta conectada es **mariano.ledesma@wowi.com.ar**. Para eso, la web necesita permiso para leer cuándo está ocupado el equipo y para crear eventos. Se hace una sola vez. Lleva unos 20 minutos.

Quien recibe la invitación no puede cambiar la charla ni sumar a otras personas: así no se puede borrar el WhatsApp que dejó en la descripción.

Mientras no esté conectada, la agenda muestra "No pudimos cargar los horarios. Probá de nuevo en un rato." y un botón para reintentar.

La agenda dice "¡Listo!" solo cuando Google confirma que la charla quedó creada en el calendario. Si algo falla, muestra un error y no agenda nada.

Antes de empezar, activá la **verificación en dos pasos** en la cuenta de Google del calendario ([myaccount.google.com/security](https://myaccount.google.com/security) → **Verificación en 2 pasos**). Así, aunque alguien consiga tu contraseña, no puede entrar.

## 1. Crear el proyecto en Google Cloud

1. Entrá a [console.cloud.google.com](https://console.cloud.google.com) con la cuenta de Google del calendario (mariano.ledesma@wowi.com.ar).
2. Arriba, en el selector de proyectos, tocá **Nuevo proyecto**. Ponele un nombre (por ejemplo, "Web agenda") y creálo.
3. Con el proyecto elegido, andá a **APIs y servicios → Biblioteca**, buscá **Google Calendar API** y tocá **Habilitar**.

## 2. Configurar la pantalla de permisos

1. Andá a **APIs y servicios → Pantalla de consentimiento de OAuth** (o **Google Auth Platform → Branding**).
2. Tipo de usuario: **Interno**. Aparece porque la cuenta es de Google Workspace (las cuentas de wowi.com.ar). Así solo la pueden usar las cuentas de la agencia y el permiso no vence. Completá el nombre de la app, tu email de soporte y tu email de contacto.
3. En **Permisos (scopes)**, agregá estos dos:
   - `https://www.googleapis.com/auth/calendar.events`
   - `https://www.googleapis.com/auth/calendar.freebusy`
4. Revisá en **Público** (o **Audience**) que diga **Interno**. Si quedó en **Externo** y en "Prueba", el permiso vence a los 7 días y la agenda deja de andar.

## 3. Crear las credenciales

1. Andá a **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth**.
2. Tipo de aplicación: **Aplicación web**.
3. En **URI de redireccionamiento autorizados**, agregá: `https://developers.google.com/oauthplayground`
4. Creálo. Copiá el **ID de cliente** y el **Secreto del cliente**. Guardalos en un lugar seguro: no los mandes por chat ni los pegues en el código.

## 4. Conseguir el permiso permanente (refresh token)

1. Entrá a [developers.google.com/oauthplayground](https://developers.google.com/oauthplayground).
2. Tocá el engranaje de arriba a la derecha, marcá **Use your own OAuth credentials** y pegá el ID y el secreto del paso anterior.
3. A la izquierda, en **Input your own scopes**, pegá los dos permisos separados por un espacio:
   `https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy`
4. Tocá **Authorize APIs**, entrá con la cuenta del calendario y aceptá.
5. Tocá **Exchange authorization code for tokens**. Copiá el **Refresh token**.
6. Volvé al engranaje y, por las dudas, cerrá la sesión del Playground.

## 5. Cerrar las puertas que ya no hacen falta

El Playground solo se usa una vez. Cuando ya tengas el refresh token:

1. Volvé a **APIs y servicios → Credenciales**, abrí tu ID de cliente y, en **URI de redireccionamiento autorizados**, borrá `https://developers.google.com/oauthplayground`. Guardá.
2. Entrá a [myaccount.google.com/permissions](https://myaccount.google.com/permissions). Si aparece **OAuth 2.0 Playground** en la lista, entrá y tocá **Quitar acceso**. (La app de la web tiene que seguir en la lista: esa no la quites.)
3. Nunca mandes las claves por chat, email ni WhatsApp, y no las pegues en el código. Cargalas vos directamente donde dice el paso 8.

## 6. El calendario de la otra persona del equipo

**La otra persona no tiene que hacer nada.** Dentro de Wowi, cada calendario se comparte con los compañeros (está así en la consola de administración), así que la cuenta conectada ya ve cuándo está ocupada. La web solo usa eso: cuándo está ocupada, no qué tiene.

Lo único que hace falta es poner su email en la clave `GOOGLE_BUSY_CALENDAR_IDS` del paso 8. No se escribe en el código ni en ningún archivo del proyecto.

Si la agenda no muestra horarios, puede ser que ese calendario no se pueda leer. La agenda prefiere no ofrecer nada antes que ofrecer un horario en el que alguien del equipo está ocupado. Para arreglarlo, cualquiera de estas dos:

- **Quien administra wowi.com.ar:** en [admin.google.com](https://admin.google.com), **Apps → Google Workspace → Calendar → Configuración de uso compartido**, revisa que "Dentro de wowi" esté, como mínimo, en **Solo información de disponible/ocupado**.
- **La otra persona:** en [calendar.google.com](https://calendar.google.com), **Configuración** → su calendario → **Compartir con personas o grupos específicos**, suma a la cuenta conectada con **Ver solo libre/ocupado (ocultar detalles)**.

## 7. Cloudflare Turnstile (el control anti-robots)

Turnstile revisa, sin molestar a la persona, que quien reserva no sea un robot. Casi siempre no se ve; a veces pide tocar un recuadro. Es gratis.

1. Creá una cuenta gratis en [dash.cloudflare.com](https://dash.cloudflare.com) (o entrá con la que ya tengas).
2. En el menú, andá a **Turnstile** y tocá **Add widget** (Agregar widget).
3. Ponele un nombre (por ejemplo, "Agenda web").
4. En **Hostnames**, por ahora agregá solo `localhost` (para probar en la compu). Cuando la web se publique, volvé y sumá la dirección que te da Cloudflare (la que termina en `.workers.dev` o `.pages.dev`) y, más adelante, el dominio propio.
5. En **Widget Mode**, elegí **Managed**.
6. Creálo. Cloudflare te muestra dos claves:
   - **Site Key**: va en `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Es pública a propósito (se ve en la página), así que no es un secreto.
   - **Secret Key**: va en `TURNSTILE_SECRET_KEY`. Esta sí es secreta.

Mientras pruebes en la compu sin estas claves, la web usa las claves de prueba oficiales de Cloudflare, que siempre dejan pasar. **En la web publicada no:** sin las claves, la agenda no agenda nada.

## 8. Cargar las claves en la web

Son siete claves:

| Nombre | Qué va |
|---|---|
| `GOOGLE_CLIENT_ID` | El ID de cliente del paso 3 |
| `GOOGLE_CLIENT_SECRET` | El secreto del cliente del paso 3 |
| `GOOGLE_REFRESH_TOKEN` | El refresh token del paso 4 |
| `GOOGLE_CALENDAR_ID` | El calendario donde se crean las charlas. Si es el principal, `primary` (o dejala vacía) |
| `GOOGLE_BUSY_CALENDAR_IDS` | La dirección del calendario de la otra persona del equipo (paso 6). Si un día hay más personas, van separadas por comas |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | La Site Key de Turnstile del paso 7 (pública) |
| `TURNSTILE_SECRET_KEY` | La Secret Key de Turnstile del paso 7 |

- **En la compu:** en el archivo `.env.local` de la carpeta del proyecto (nunca se sube a GitHub).
- **En el hosting:** en Cloudflare, como explica la guía "Publicar en Cloudflare" (`docs/publicar-en-cloudflare.md`): la clave pública del anti-robots va en GitHub como variable y las otras seis en Cloudflare como secretos.

Solo la Site Key de Turnstile empieza con `NEXT_PUBLIC_`, porque el navegador la necesita y no es secreta. Las otras seis no: así nunca llegan al navegador.

## Qué horarios se ofrecen

- De lunes a viernes, de 9 a 18 h (hora de Argentina): una charla cada 30 minutos, la primera a las 9 y la última a las 17:30.
- Charlas de 30 minutos.
- Desde mañana y hasta 60 días adelante.
- Se ocultan los horarios en los que cualquiera de las dos personas del equipo ya tiene algo en su calendario. La web lo consulta cada vez que alguien abre la agenda, así que un evento nuevo se refleja al recargar.

## Si algo se filtra

Si alguna clave de Google se publica por error, entrá a **Credenciales**, borrá el ID de cliente, creá uno nuevo y repetí los pasos 4, 5 y 8. Si se filtra la Secret Key de Turnstile, en Cloudflare abrí el widget y tocá **Rotate Secret Key**, y cargá la nueva. Borrarla de un archivo no alcanza.

## Pasar de la cuenta personal a la de la agencia

Hasta ahora la agenda estaba conectada con una cuenta personal. Para pasarla a mariano.ledesma@wowi.com.ar:

1. Hacé los pasos 1 a 6 con mariano.ledesma@wowi.com.ar (pantalla de permisos en **Interno**).
2. Cargá las claves nuevas de Google en Cloudflare, en lugar de las viejas (paso 8), y sumá `GOOGLE_BUSY_CALENDAR_IDS`.
3. Abrí la agenda de la web y revisá que muestre horarios. Si podés, agendá una charla de prueba y borrala después.
4. Con la cuenta personal vieja, entrá a [myaccount.google.com/permissions](https://myaccount.google.com/permissions), buscá la app de la web y tocá **Quitar acceso**.
5. Con la cuenta personal vieja, en [console.cloud.google.com](https://console.cloud.google.com), en **APIs y servicios → Credenciales**, borrá el ID de cliente viejo (o el proyecto entero).

Así el refresh token viejo deja de servir.
