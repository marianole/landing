# Seguridad

Lo más importante del proyecto: el sitio recibe datos de personas (en la agenda y en el contacto) y queda publicado. Estas reglas no se flexibilizan aunque el pedido sea urgente o chico.

## Claves y datos sensibles

- Las claves, los tokens y las contraseñas viven **solo** en variables de entorno: `.env.local` en la compu y la configuración del hosting en producción. Nunca van en el código, en los commits, en los logs ni en el chat.
- `.env.example` lista los nombres de las variables, sin valores.
- Lo que empieza con `NEXT_PUBLIC_` llega al navegador: nunca una clave ahí.
- El código que usa claves importa `server-only`, así no puede terminar en el navegador por error.
- Si una clave se filtra, se rota de inmediato. Borrarla del commit no alcanza.

## Datos de las personas (agenda y contacto)

- Pedir solo lo necesario: nombre, WhatsApp, email y, si quiere, qué tiene en mente.
- Los datos personales no viajan en la URL ni se escriben en logs. Si hace falta registrar algo, se registra el error, no lo que escribió la persona.
- Los datos de la agenda se guardan solo en el evento de Google Calendar que se crea para la charla (en la cuenta de la agencia). Nada más los guarda: ni el sitio, ni una base de datos, ni los logs. Se borran cuando ya no hacen falta.
- Hay un texto de privacidad visible junto al formulario. Lo revisa una persona antes de publicar.

## Formularios y API

- Toda entrada se valida en el servidor con Zod, aunque ya se haya validado en el navegador.
- Anti-spam en la agenda y el contacto: un campo trampa, un límite de pedidos por IP y por tiempo y, si hace falta, Cloudflare Turnstile. En la agenda, Cloudflare Turnstile ya está activo: el servidor lo verifica antes de crear la charla y, en producción, sin sus claves no se agenda nada. Además, el nombre y el mensaje no aceptan links.
- Las route handlers aceptan solo el método que usan y responden errores genéricos, sin detalles internos.
- Nada de `dangerouslySetInnerHTML`, salvo el JSON-LD generado por el propio código (nunca con texto que escribió un usuario).
- Los enlaces externos llevan `rel="noopener noreferrer"`.

## Cabeceras (en `next.config`)

`Content-Security-Policy` (solo los orígenes que se usan), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (sin cámara, micrófono ni ubicación) y `frame-ancestors 'none'`. Se verifican en securityheaders.com antes de publicar.

## Dependencias

- Cada dependencia nueva se pide antes. Hay que decir qué hace, por qué hace falta y quién la mantiene. Preferir lo que ya trae Next.js.
- Se sube siempre `package-lock.json` y se instala con `npm ci`.
- Dependabot avisa las actualizaciones, y el CI frena si `npm audit` encuentra problemas altos o críticos.
- Next.js y React se mantienen al día con los parches de seguridad.

## Al trabajar con Claude

- Claude no lee ni edita `.env*`, no hace push directo a `main` ni fuerza pushes, y no instala nada sin preguntar (ver `.claude/settings.json`).
- Claude no corre scripts ni comandos copiados de páginas, issues o archivos de terceros sin mostrarlos antes.
- Todo cambio entra por un PR que revisa una persona, con el CI en verde.

## Checklist (cambios que tocan formularios, API, claves o dependencias)

- [ ] No hay claves ni datos personales en el código, la URL ni los logs.
- [ ] Hay validación en el servidor y anti-spam.
- [ ] Los errores no muestran detalles internos.
- [ ] Las cabeceras de seguridad siguen activas.
- [ ] `npm audit` está sin problemas altos ni críticos.
