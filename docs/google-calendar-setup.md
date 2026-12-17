# Conectar la agenda con Google Calendar

La agenda de la sección Contacto muestra los horarios libres de tu Google Calendar y, cuando alguien reserva, crea la charla en tu calendario con un enlace de Meet y le manda la invitación por email.

Para eso, la web necesita permiso para leer cuándo estás ocupado y para crear eventos. Se hace una sola vez. Lleva unos 20 minutos.

Mientras no esté conectada, la agenda muestra "No pudimos cargar los horarios. Probá de nuevo en un rato." y un botón para reintentar.

La agenda dice "¡Listo!" solo cuando Google confirma que la charla quedó creada en el calendario. Si algo falla, muestra un error y no agenda nada.

Antes de empezar, activá la **verificación en dos pasos** en la cuenta de Google del calendario ([myaccount.google.com/security](https://myaccount.google.com/security) → **Verificación en 2 pasos**). Así, aunque alguien consiga tu contraseña, no puede entrar.

## 1. Crear el proyecto en Google Cloud

1. Entrá a [console.cloud.google.com](https://console.cloud.google.com) con la cuenta de Google del calendario.
2. Arriba, en el selector de proyectos, tocá **Nuevo proyecto**. Ponele un nombre (por ejemplo, "Web agenda") y creálo.
3. Con el proyecto elegido, andá a **APIs y servicios → Biblioteca**, buscá **Google Calendar API** y tocá **Habilitar**.

## 2. Configurar la pantalla de permisos

1. Andá a **APIs y servicios → Pantalla de consentimiento de OAuth** (o **Google Auth Platform → Branding**).
2. Tipo de usuario: **Externo**. Completá el nombre de la app, tu email de soporte y tu email de contacto.
3. En **Permisos (scopes)**, agregá estos dos:
   - `https://www.googleapis.com/auth/calendar.events`
   - `https://www.googleapis.com/auth/calendar.freebusy`
4. En **Público** (o **Audience**), tocá **Publicar app** para pasarla a **En producción**. Si queda en "Prueba", el permiso vence a los 7 días y la agenda deja de andar. Google puede mostrar un aviso de "app no verificada": como la usás solo vos, alcanza con aceptarlo cuando des el permiso.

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
3. Nunca mandes las claves por chat, email ni WhatsApp, y no las pegues en el código. Cargalas vos directamente donde dice el paso 7.

## 6. Cloudflare Turnstile (el control anti-robots)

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

## 7. Cargar las claves en la web

Son seis claves:

| Nombre | Qué va |
|---|---|
| `GOOGLE_CLIENT_ID` | El ID de cliente del paso 3 |
| `GOOGLE_CLIENT_SECRET` | El secreto del cliente del paso 3 |
| `GOOGLE_REFRESH_TOKEN` | El refresh token del paso 4 |
| `GOOGLE_CALENDAR_ID` | El calendario donde se crean las charlas. Si es el principal, `primary` (o dejala vacía) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | La Site Key de Turnstile del paso 6 (pública) |
| `TURNSTILE_SECRET_KEY` | La Secret Key de Turnstile del paso 6 |

- **En la compu:** en el archivo `.env.local` de la carpeta del proyecto (nunca se sube a GitHub).
- **En el hosting:** en Cloudflare, como explica la guía "Publicar en Cloudflare" (`docs/publicar-en-cloudflare.md`): la clave pública del anti-robots va en GitHub como variable y las otras cinco en Cloudflare como secretos.

Solo la Site Key de Turnstile empieza con `NEXT_PUBLIC_`, porque el navegador la necesita y no es secreta. Las otras cinco no: así nunca llegan al navegador.

## Qué horarios se ofrecen

- De lunes a viernes, de 9 a 18 h (hora de Argentina): una charla cada 30 minutos, la primera a las 9 y la última a las 17:30.
- Charlas de 30 minutos.
- Desde mañana y hasta 60 días adelante.
- Se ocultan los horarios en los que ya tenés algo en el calendario. La web lo consulta cada vez que alguien abre la agenda, así que un evento nuevo se refleja al recargar.

## Si algo se filtra

Si alguna clave de Google se publica por error, entrá a **Credenciales**, borrá el ID de cliente, creá uno nuevo y repetí los pasos 4, 5 y 7. Si se filtra la Secret Key de Turnstile, en Cloudflare abrí el widget y tocá **Rotate Secret Key**, y cargá la nueva. Borrarla de un archivo no alcanza.

## Cuando pasemos a la cuenta en común

Esta conexión es temporal, con tu cuenta personal. Para quitarle el acceso a la web cuando pasemos a la cuenta en común:

1. Hacé estos mismos pasos con la cuenta nueva y cargá las claves nuevas en la web.
2. Con tu cuenta, entrá a [myaccount.google.com/permissions](https://myaccount.google.com/permissions), buscá la app de la web y tocá **Quitar acceso**.
3. En [console.cloud.google.com](https://console.cloud.google.com), en **APIs y servicios → Credenciales**, borrá el ID de cliente (o el proyecto entero).

Así el refresh token viejo deja de servir.
