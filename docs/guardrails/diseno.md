# Diseño

La referencia es el bosquejo v31 (artifact de diseño "Landing estudio web", Page 2). Lo que está ahí se respeta tal cual. Lo que no está se resuelve con estas reglas, que siguen los criterios de impeccable.style. **No agregar nada que "quede lindo" si no está en el bosquejo ni acá.**

## Colores (paleta Tropical)

Solo estos. Se usan como variables desde `src/styles/tokens.css`, nunca como hex sueltos en los componentes.

| Token | Hex | Para qué |
|---|---|---|
| `--cream` (crema) | #FCF8F0 | Fondo general |
| `--violet` (violeta) | #4B2E83 | Marca: botones, bloques destacados |
| `--lime` (lima) | #A8D91C | Acento: flecha del botón, palabra destacada, Contacto |
| `--ink` (tinta) | #2E1B55 | Títulos y texto |
| `--sand` (arena) | #F8EFDD | Fondos suaves, texto claro sobre tinta |
| `--lavender` (lavanda) | #CDBFEA | Texto secundario sobre violeta o tinta |
| `--violet-gray` (violeta gris) | #5E5079 | Texto secundario sobre crema o blanco |
| `--line` (línea) | #EAE1D0 | Bordes y separadores; nunca texto |
| `--white` (blanco) | #FFFFFF | Tarjetas, calendario, campos |
| `--whatsapp` | #25D366 | Solo el botón de WhatsApp |

Nunca: lima sobre crema (`--lime` sobre `--cream`, 1,6:1), blanco sobre lima (`--white` sobre `--lime`, 1,7:1) ni violeta sobre tinta (`--violet` sobre `--ink`, 1,4:1). La bufanda de la mascota es siempre lima.

## Tipografía

- **Hilo** (propia) para títulos: **Bold** desde 48 px y **Regular** para títulos chicos, desde 32 px.
- **Hilo Puntada** (la costura) solo sobre una palabra suelta grande, desde 96 px, y una sola vez por pantalla.
- **Barlow** para párrafos, botones, formularios y todo lo demás. Cuerpo desde 16 px, con interlineado de 1,5.
- Largo de línea de los párrafos: entre 60 y 75 caracteres. Títulos con `text-wrap: balance` y párrafos con `text-wrap: pretty`.
- Nada de estirar, inclinar ni contornear las letras.

## Imágenes

- Objetos, íconos y mascota son **de fieltro**, con fondo transparente. No usar íconos de línea genéricos, emojis ni mockups de pantalla.
- Formato WebP o AVIF con `next/image`, con ancho y alto declarados y `alt` que describa la imagen. Las decorativas llevan `alt=""`.
- Solo fotos reales del equipo, y Clari nunca aparece.

## Prohibido (aunque parezca buena idea)

- Etiquetas o "chips" arriba de un título (eyebrows).
- Numeración tipo 01 / 02 / 03, salvo que el orden sea información necesaria.
- Texto con degradé, vidrio esmerilado, blur decorativo, brillos o halos.
- Bordes de color a un costado de tarjetas o avisos.
- Grillas de tarjetas idénticas con ícono, título y texto como estructura de una sección nueva.
- Tarjetas dentro de tarjetas.
- Monospace como decoración.
- Movimiento sin función: rebotes, elásticos, cursores propios, inclinación 3D, marquesinas automáticas, puntos que laten.
- Mostrar código o animaciones "de programación".

## Movimiento

- Lo que ya anima el bosquejo (la palabra que cambia en el hero y las entradas al scrollear) se mantiene. No se suman efectos nuevos.
- El contenido está **visible desde el inicio**: la animación parte de un estado ya visible y nunca deja algo en opacidad 0 si el JavaScript falla.
- Transiciones de interfaz de 150 a 250 ms, con salida suave.
- Con `prefers-reduced-motion: reduce` no hay desplazamientos ni la palabra cambia sola.

## Checklist de cada sección

- [ ] Se ve igual que en el bosquejo v31, en 1440 y en 390 px.
- [ ] Sin scroll horizontal; los toques en celular miden al menos 44 × 44 px.
- [ ] Contraste: texto de 4,5:1 o más; texto grande de 3:1 o más.
- [ ] Foco visible con teclado; hover, foco y deshabilitado diseñados.
- [ ] Solo tokens de color y medidas; sin valores sueltos.
- [ ] Nada de la lista "Prohibido".
- [ ] Se lee bien con un texto el doble de largo (por ejemplo, un nombre de rubro largo).
