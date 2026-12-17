# Publicar la web en Cloudflare

La web se publica en Cloudflare Workers, y la publica **GitHub, solo**:

1. Se aprueba una propuesta de cambio y se suma a `main`.
2. GitHub corre todas las pruebas automáticas.
3. Si todas dan bien, GitHub publica la web en Cloudflare y crea una **versión** nueva (por ejemplo `v2026.12.17.1`). Si alguna falla, no se publica nada.

Nadie tiene que publicar a mano. Los pasos de esta guía se hacen **una sola vez**. Las claves las cargás vos en los paneles de Cloudflare y de GitHub: nunca van en el código ni en el chat.

> **No conectes el repositorio desde el panel de Cloudflare** (la opción "Import a repository" de Workers & Pages). Si lo conectás, Cloudflare también publicaría por su cuenta, sin esperar las pruebas.

## 1. Crear el permiso para que GitHub publique

GitHub necesita un permiso de Cloudflare (un "token") que le deje publicar Workers y nada más.

1. Entrá a [dash.cloudflare.com](https://dash.cloudflare.com), tocá tu perfil (arriba a la derecha) → **My Profile** → **API Tokens**.
2. Tocá **Create Token** y elegí la plantilla **Edit Cloudflare Workers**.
3. En **Account Resources**, elegí solo tu cuenta. En **Zone Resources**, si te pide, elegí **All zones from an account** con tu cuenta.
4. Tocá **Continue to summary** → **Create Token**. Copiá el token: se muestra **una sola vez**.
5. Copiá también el **Account ID**: está en la página principal de **Workers & Pages**, en la columna de la derecha.

## 2. Dónde va cada clave

Son 8 en total: 3 en GitHub y 5 en Cloudflare.

### En GitHub: lo que se usa para armar y publicar

En el repositorio: **Settings → Secrets and variables → Actions**.

En la pestaña **Secrets** (después de guardarlos, no se pueden volver a ver):

| Nombre | Qué es |
|---|---|
| `CLOUDFLARE_API_TOKEN` | El token del paso 1 |
| `CLOUDFLARE_ACCOUNT_ID` | El Account ID del paso 1 |

En la pestaña **Variables**:

| Nombre | Qué es |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | La clave pública del anti-robots: panel de Cloudflare → **Turnstile** → tu widget → **Site Key** |

La clave del anti-robots que empieza con `NEXT_PUBLIC_` es **pública**: se ve en la web, y está bien que así sea. Por eso va como variable y no como secreto. Se usa al armar la web: si la cambiás, se aplica en la próxima publicación.

### En Cloudflare: las 5 claves privadas de la web

Necesitan existir el Worker `landing`, que se crea con la primera publicación (paso 3). Después, en **Workers & Pages → landing → Settings → Variables and Secrets → Add**, cargá cada una con el tipo **Secret**:

| Nombre | De dónde sale |
|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud Console → **APIs y servicios → Credenciales** |
| `GOOGLE_CLIENT_SECRET` | En el mismo lugar que la anterior |
| `GOOGLE_REFRESH_TOKEN` | Se genera una vez, con la cuenta de Google del calendario |
| `GOOGLE_CALENDAR_ID` | Google Calendar → configuración del calendario → **ID del calendario** |
| `TURNSTILE_SECRET_KEY` | Panel de Cloudflare → **Turnstile** → tu widget → **Secret Key** |

GitHub nunca ve estas claves, y se conservan aunque se vuelva a publicar la web. Hasta que las cargues, la web se ve igual, pero la agenda no puede mostrar horarios ni guardar turnos.

Si una clave se filtra, **rotala**: creá una nueva (en Google, en Turnstile o en los tokens de Cloudflare), cargala en su lugar y borrá la vieja. Borrarla de un mensaje o de un archivo no alcanza.

## 3. La primera publicación

1. Con los 3 datos de GitHub cargados, sumá cualquier cambio a `main`, o volvé a correr las pruebas del último cambio desde **Actions** → **ci** → **Re-run all jobs**.
2. Cuando termina, en **Actions** se ven dos pasos: `ci` (las pruebas) y `deploy` (la publicación).
3. Cloudflare te da la dirección de la web. Termina en `workers.dev`, por ejemplo `landing.tu-cuenta.workers.dev`. Está en **Workers & Pages → landing → Settings → Domains & Routes**.
4. Cargá las 5 claves privadas del paso 2.

## 4. El anti-robots (Turnstile) tiene que conocer la dirección de la web

El anti-robots solo funciona en las direcciones que tenga anotadas. Sin eso, el formulario de la agenda no deja enviar.

1. Andá a **Turnstile** → tu widget → **Settings** (o **Edit**) → **Hostname management**.
2. Tocá **Add hostname**, pegá la dirección `workers.dev` **sin** `https://` y guardá.

## 5. Versiones y cómo volver atrás

- **Cada publicación es una versión.** Se numera por fecha: `v2026.12.17.1` es la primera del 17/12/2026, `v2026.12.17.2` la segunda de ese día. Están en GitHub, en **Releases**, con la lista de cambios que entraron desde la versión anterior.

La web se publica en Cloudflare Workers, y la publica **GitHub, solo**:

1. Se aprueba una propuesta de cambio y se suma a `main`.
2. GitHub corre todas las pruebas automáticas.
3. Si todas dan bien, GitHub publica la web en Cloudflare y crea una **versión** nueva (por ejemplo `v2026.12.17.1`). Si alguna falla, no se publica nada.

Nadie tiene que publicar a mano. Los pasos de esta guía se hacen **una sola vez**. Las claves las cargás vos en los paneles de Cloudflare y de GitHub: nunca van en el código ni en el chat.

> **No conectes el repositorio desde el panel de Cloudflare** (la opción "Import a repository" de Workers & Pages). Si lo conectás, Cloudflare también publicaría por su cuenta, sin esperar las pruebas.

## 1. Crear el permiso para que GitHub publique

GitHub necesita un permiso de Cloudflare (un "token") que le deje publicar Workers y nada más.

1. Entrá a [dash.cloudflare.com](https://dash.cloudflare.com), tocá tu perfil (arriba a la derecha) → **My Profile** → **API Tokens**.
2. Tocá **Create Token** y elegí la plantilla **Edit Cloudflare Workers**.
3. En **Account Resources**, elegí solo tu cuenta. En **Zone Resources**, si te pide, elegí **All zones from an account** con tu cuenta.
4. Tocá **Continue to summary** → **Create Token**. Copiá el token: se muestra **una sola vez**.
5. Copiá también el **Account ID**: está en la página principal de **Workers & Pages**, en la columna de la derecha.

## 2. Dónde va cada clave

Son 8 en total: 3 en GitHub y 5 en Cloudflare.

### En GitHub: lo que se usa para armar y publicar

En el repositorio: **Settings → Secrets and variables → Actions**.

En la pestaña **Secrets** (después de guardarlos, no se pueden volver a ver):

| Nombre | Qué es |
|---|---|
| `CLOUDFLARE_API_TOKEN` | El token del paso 1 |
| `CLOUDFLARE_ACCOUNT_ID` | El Account ID del paso 1 |

En la pestaña **Variables**:

| Nombre | Qué es |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | La clave pública del anti-robots: panel de Cloudflare → **Turnstile** → tu widget → **Site Key** |

La clave del anti-robots que empieza con `NEXT_PUBLIC_` es **pública**: se ve en la web, y está bien que así sea. Por eso va como variable y no como secreto. Se usa al armar la web: si la cambiás, se aplica en la próxima publicación.

### En Cloudflare: las 5 claves privadas de la web

Necesitan existir el Worker `landing`, que se crea con la primera publicación (paso 3). Después, en **Workers & Pages → landing → Settings → Variables and Secrets → Add**, cargá cada una con el tipo **Secret**:

| Nombre | De dónde sale |
|---|---|
| `GOOGLE_CLIENT_ID` | Google Cloud Console → **APIs y servicios → Credenciales** |
| `GOOGLE_CLIENT_SECRET` | En el mismo lugar que la anterior |
| `GOOGLE_REFRESH_TOKEN` | Se genera una vez, con la cuenta de Google del calendario |
| `GOOGLE_CALENDAR_ID` | Google Calendar → configuración del calendario → **ID del calendario** |
| `TURNSTILE_SECRET_KEY` | Panel de Cloudflare → **Turnstile** → tu widget → **Secret Key** |

GitHub nunca ve estas claves, y se conservan aunque se vuelva a publicar la web. Hasta que las cargues, la web se ve igual, pero la agenda no puede mostrar horarios ni guardar turnos.

Si una clave se filtra, **rotala**: creá una nueva (en Google, en Turnstile o en los tokens de Cloudflare), cargala en su lugar y borrá la vieja. Borrarla de un mensaje o de un archivo no alcanza.

## 3. La primera publicación

1. Con los 3 datos de GitHub cargados, sumá cualquier cambio a `main`, o volvé a correr las pruebas del último cambio desde **Actions** → **ci** → **Re-run all jobs**.
2. Cuando termina, en **Actions** se ven dos pasos: `ci` (las pruebas) y `deploy` (la publicación).
3. Cloudflare te da la dirección de la web. Termina en `workers.dev`, por ejemplo `landing.tu-cuenta.workers.dev`. Está en **Workers & Pages → landing → Settings → Domains & Routes**.
4. Cargá las 5 claves privadas del paso 2.

## 4. El anti-robots (Turnstile) tiene que conocer la dirección de la web

El anti-robots solo funciona en las direcciones que tenga anotadas. Sin eso, el formulario de la agenda no deja enviar.

1. Andá a **Turnstile** → tu widget → **Settings** (o **Edit**) → **Hostname management**.
2. Tocá **Add hostname**, pegá la dirección `workers.dev` **sin** `https://` y guardá.

## 5. Versiones y cómo volver atrás

- **Cada publicación es una versión.** Se numera por fecha: `v2026.12.17.1` es la primera del 17/12/2026, `v2026.12.17.2` la segunda de ese día. Están en GitHub, en **Releases**, con la lista de cambios que entraron desde la versión anterior.
- **El historial de publicaciones** está en GitHub, en **Deployments** (entorno `production`). En Cloudflare, en **Workers & Pages → landing → Deployments**, cada publicación lleva el mismo número de versión.
- **Si una versión sale mal:** en **Workers & Pages → landing → Deployments**, elegí la versión anterior y tocá **Rollback**. La web vuelve a esa versión en segundos. Después se arregla el problema con una propuesta de cambio, como siempre, y la próxima publicación sale con el arreglo.
- **Si más adelante querés aprobar cada publicación a mano:** en el repositorio, **Settings → Environments → production → Required reviewers**, agregate. GitHub va a esperar tu OK antes de publicar.

## 6. Más adelante: el dominio propio

Cuando compres el dominio:

1. Sumalo a tu cuenta de Cloudflare: **Add a domain**. Seguí los pasos para que Cloudflare maneje el dominio.
2. En **Workers & Pages → landing → Settings → Domains & Routes → Add → Custom domain**, escribí el dominio (por ejemplo `tu-dominio.com.ar`). Si querés, repetilo con `www.`.
3. En **Turnstile** → tu widget → **Hostname management**, sumá el dominio nuevo (y el `www.`, si lo usás). La dirección `workers.dev` la podés dejar o sacar.
4. Avisá en el proyecto para cargar el dominio en la configuración de la web. Hasta entonces, la ficha para Google (la dirección principal y el mapa del sitio) apunta a una dirección provisoria.

## Probar en tu compu antes de publicar

- `npm run preview`: arma la web como la arma Cloudflare y la abre en tu compu.
- `npm run build:cloudflare`: solo la arma. Las pruebas automáticas de GitHub también corren este paso en cada propuesta de cambio.

Las claves para probar en tu compu van en tu archivo de claves privadas de siempre, el que no se sube a GitHub.

## Para tener en cuenta

- **Imágenes:** se muestran tal cual están, sin el servicio pago de imágenes de Cloudflare. Ya están preparadas livianas.
- **Límite de pedidos de la agenda:** funciona, pero cada servidor de Cloudflare cuenta por su lado. Alguien que reparte sus pedidos entre varios servidores podría pasar un poco más del límite. Se puede reforzar con la herramienta de límites de Cloudflare, como un cambio aparte.
- **Plan gratis:** alcanza para esta web. El tamaño de la web armada está muy por debajo del máximo del plan gratis.
