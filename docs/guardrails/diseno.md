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
| `--lime-deep` (lima oscuro) | #8CC010 | Solo "Juntos" en Equipo (excepción (s)) |
| `--call-red` (rojo de llamada) | #E5484D | Solo el puntito y el botón de colgar del celular de Proceso (excepción (k)) |

Nunca: lima sobre crema (`--lime` sobre `--cream`, 1,6:1; salvo el instante de la excepción (e) y el "Juntos" de la excepción (s), en `--lime-deep`), blanco sobre lima (`--white` sobre `--lime`, 1,7:1) ni violeta sobre tinta (`--violet` sobre `--ink`, 1,4:1; salvo el instante de la excepción (o)).

## Tipografía

- **Hilo** (propia) para títulos: **Bold** desde 48 px y **Regular** para títulos chicos, desde 32 px (salvo las excepciones (b), (d), (i), (j), (l), (t), (u), (v), (x) y (z) de abajo).
- **Hilo Puntada** (la costura) solo sobre una palabra suelta grande, desde 96 px, y una sola vez por pantalla.
- **Barlow** para párrafos, botones, formularios y todo lo demás. Cuerpo desde 16 px, con interlineado de 1,5 (salvo las tarjetas del abanico de la excepción (b), los textos de adorno del celular de la excepción (k), el rubro de las opiniones de la excepción (t), las etiquetas chicas de Contacto de la excepción (v), la lista y el botón de las tarjetas de Servicios de la excepción (x) y los textos del pie de la excepción (y)).
- Largo de línea de los párrafos: entre 60 y 75 caracteres. Títulos con `text-wrap: balance` (salvo las excepciones (i), (j), (l), (t), (u), (v) y (x) de abajo) y párrafos con `text-wrap: pretty`.
- Nada de estirar, inclinar ni contornear las letras.

## Imágenes

- Objetos e íconos son **de fieltro**. La mascota es **Wowi**, un erizo de peluche con púas violetas. Todos van con fondo transparente. No usar íconos de línea genéricos, emojis ni mockups de pantalla (salvo las excepciones (k), (v) y (x) de abajo).
- La referencia de la mascota es la página "Mascota" del archivo de diseño (Wowi y sus poses), que reemplaza a la mascota del bosquejo v31.
- Formato WebP o AVIF con `next/image`, con ancho y alto declarados y `alt` que describa la imagen. Las decorativas llevan `alt=""`.
- Solo fotos reales del equipo, y Clari nunca aparece.

## Prohibido (aunque parezca buena idea)

- Etiquetas o "chips" arriba de un título (eyebrows).
- Numeración tipo 01 / 02 / 03, salvo que el orden sea información necesaria.
- Texto con degradé, vidrio esmerilado, blur decorativo, brillos o halos (salvo las sombras de las excepciones (f) y (aa) de abajo).
- Bordes de color a un costado de tarjetas o avisos (la barrita del paso abierto de Proceso no es una tarjeta: ver la excepción (m)).
- Grillas de tarjetas idénticas con ícono, título y texto como estructura de una sección nueva (salvo las excepciones (g) y (v) de abajo).
- Tarjetas dentro de tarjetas.
- Monospace como decoración (la etiqueta "30 minutos por videollamada" de la excepción (v) va en Barlow).
- Movimiento sin función: rebotes, elásticos, cursores propios, inclinación 3D, marquesinas automáticas, puntos que laten (salvo las excepciones (a), (c), (h), (k), (p), (q), (t), (v), (w), (x) y (z) de abajo).
- Mostrar código o animaciones "de programación".

## Movimiento

- Lo que ya anima el bosquejo (la palabra que cambia en el hero, las entradas al scrollear y el cambio de color del fondo entre secciones) se mantiene. No se suman efectos nuevos, salvo las excepciones aprobadas de abajo (en el Hero, (a) y (z); en Proceso, (k), (m) y (n); en Equipo, (p) y (q); en Opiniones, (t); en Preguntas, (u); en Contacto, (v); en las palabras gigantes de fondo, (w); en Servicios, (x)).
- El contenido está **visible desde el inicio**: la animación parte de un estado ya visible y nunca deja algo en opacidad 0 si el JavaScript falla (ver las excepciones (a) y (c) de abajo: si el JavaScript no corre, el abanico se ve abierto y la frase se ve entera).
- Transiciones de interfaz de 150 a 250 ms, con salida suave (salvo las excepciones (a), (e), (h), (n), (p), (q), (u), (v), (w) y (x) de abajo).
- Con `prefers-reduced-motion: reduce` no hay desplazamientos ni la palabra cambia sola.

## Excepciones aprobadas

Aprobadas por la persona el 22/12/2026, solo para el Hero. No valen para otras secciones. El Hero sigue el archivo de diseño "wowi-web" en lugar del bosquejo v31: reemplazan a la órbita que giraba y a sus tarjetas de vidrio (aprobadas el 14/12/2026).

- **(a) Abanico de tarjetas.** Debajo del título, las siete tarjetas de "Modalidad de trabajo" se abren detrás de Wowi cuando esa zona entra en pantalla, con un rebote chico, y se vuelven a cerrar al salir. En compu se abren como un abanico (1 s) por encima de la cabeza de Wowi; abiertas, flotan despacio, subiendo y bajando unos 12 px cada 3,4 s, un poco desfasadas, y con el mouse encima una tarjeta se pone adelante de las otras, sube y crece un poco, con un rebote chico (0,4 s), y deja de flotar. En celular van en filas arriba de Wowi, apenas inclinadas, y aparecen una detrás de otra (0,8 s), sin flotar. Todo como en el diseño, fuera de la regla de 150 a 250 ms. Cerradas, las tarjetas no se ven: por eso, sin JavaScript o con movimiento reducido el abanico se ve abierto desde el inicio y quieto.
- **(b) Medidas del Hero por debajo de las reglas.** Como en el diseño, el título ocupa la primera pantalla, centrado, y en celular mide unos 39 px (la palabra que se escribe queda en Hilo Bold por debajo de los 48 px de la regla), para que "Hacemos la web de" entre en un renglón. Las tarjetas del abanico tienen el título en Barlow 800 de 17 px y una frase de 13 px debajo; en celular son más chicas, con el título en 10,5 px y sin la frase (queda solo para los lectores de pantalla).

Aprobada por la persona el 30/12/2026, solo para el título del Hero.

- **(z) Título del Hero como en el diseño "wowi-web" (27/12/2026).** "Hacemos la web de" va en Barlow 900, no en Hilo; solo la palabra que se escribe ("tu negocio.", "tu consultorio.", etc.) va en Hilo Bold, en tinta sobre el recuadro lima, que ya no va inclinado. La palabra se borra y se escribe letra por letra, como antes, con los tiempos del diseño (empieza a los 2,2 s, cada letra en 85 ms, se borra en 38 ms por letra y queda completa 1,9 s). Al lado hay un cursor tinta que titila una vez por segundo. Con movimiento reducido la palabra no cambia y el cursor queda quieto; sin JavaScript se ve "tu negocio." y el cursor titila igual. El H1 completo sigue en la página para Google y los lectores de pantalla.

Aprobadas por la persona el 14/12/2026, solo para Conocenos. No valen para otras secciones.

- **(c) Palabras que caen.** En la frase de Conocenos, las palabras arrancan invisibles y caen inclinadas, con un rebote chico, a medida que se scrollea. Sin JavaScript o con movimiento reducido, la frase se ve entera desde el inicio y no se mueve.
- **(d) Palabras destacadas.** "personas," y "con vos," van en Hilo Bold y en lima, a 32 px en celular (por debajo de los 48 px de la regla).

Desde el 22/12/2026, la frase de Conocenos sigue el diseño "wowi-web final" en lugar del bosquejo v31: va alineada a la izquierda, a la par de la palabra gigante "Nosotros", con más aire arriba en compu y justo debajo de la palabra en celular.

Aprobadas por la persona el 14/12/2026, para la portada.

- **(e) El fondo cambia de color entre secciones.** Al scrollear, el fondo de la página pasa suavemente (unos 0,8 s, como en el bosquejo) al color de la sección que está en el medio de la pantalla. Es la animación del bosquejo y queda fuera de la regla de 150 a 250 ms. Con movimiento reducido el color cambia de golpe; sin JavaScript cada sección muestra su propio fondo, con cortes netos. Al entrar a Conocenos, "personas," y "con vos," pueden verse en lima sobre crema mientras el borde de arriba de Conocenos está en la mitad de abajo de la pantalla (al scrollear es un instante; con el scroll quieto o con movimiento reducido se queda), igual que en el bosquejo: aprobado como excepción a "nunca lima sobre crema" solo para ese paso.
- **(f) Mancha crema y sombra de la mascota.** Solo en el Hero (aprobadas el 22/12/2026), como en el diseño "wowi-web": una mancha crema grande, de bordes suaves, detrás del abanico y de Wowi, que se funde con los puntitos del fondo (así esa zona sigue crema mientras el fondo de la página cambia), y una sombra ovalada y suave en el piso, debajo de Wowi. Son excepciones a "halos". Los puntitos del fondo se desvanecen hacia abajo.

Aprobadas por la persona el 15/12/2026, solo para Servicios. No valen para otras secciones.

- **(g) Tres tarjetas en fila.** Tres tarjetas parecidas una al lado de la otra, cada una con imagen, título y texto, como en el bosquejo. Detrás de cada tarjeta hay una placa lisa (lima detrás de las blancas, blanca detrás de la lima), corrida e inclinada. En celular y tablet van en una sola columna.
- **(h) Tarjetas que se levantan.** Con el mouse encima o con el foco del teclado adentro, la tarjeta sube un poco y gira apenas, la placa de atrás se corre e inclina un poco más y la imagen sube, gira y crece un poco. Dura entre 0,5 y 0,6 s, como en el bosquejo (fuera de la regla de 150 a 250 ms). Con movimiento reducido no se mueve nada: solo cambia el color del botón.
- **(i) Títulos de las tarjetas.** Van en Hilo Bold entre 26 y 34 px, por debajo de los 48 px de la regla, y se cortan en renglones como en el bosquejo (sin equilibrarlos).
- **(j) Título de Servicios.** Como en el bosquejo, "Qué podemos hacer por" va en Barlow 900 blanco y solo "tu marca." en Hilo Bold lima, en un renglón en compu. En celular el título mide unos 33,5 px (como en el bosquejo), así que "tu marca." queda en Hilo Bold por debajo de los 48 px de la regla. Tampoco equilibra sus renglones, para cortarse igual que el bosquejo.

Aprobadas por la persona el 15/12/2026, solo para Proceso. No valen para otras secciones.

- **(k) Celular con pantallas que cambian.** Al lado de los pasos (arriba en celular) hay un celular dibujado con una tarjeta lima inclinada detrás, como en el bosquejo: es un mockup de pantalla y es decorativo (los lectores de pantalla no lo leen). Su pantalla cambia con el paso abierto: entra suave, los mensajes y filas aparecen de a uno, los bloques caen, hay una barra de progreso de 3,6 s en "La armamos" y la mascota entra con un rebote. Usa poses de Wowi que ya tenemos (mascota actualizada a Wowi el 17/12/2026); el cohete y el corazón de fieltro del bosquejo ya están (sumados el 22/12/2026). Como en el diseño "wowi-web" (27/12/2026), la videollamada lleva al lado de "Videollamada" un puntito rojo con un anillo lima que se abre y se apaga cada 1,4 s, y el botón de colgar es rojo (`--call-red`, aprobado por la persona el 30/12/2026, solo para eso). Sus textos chicos (de 9 a 13 px, en Barlow) son parte del dibujo. Las medidas que se repiten van en tokens `--phone-*`; las demás medidas chicas del celular (rellenos y radios de 2 a 16 px) son parte del dibujo, como en el bosquejo. Sin JavaScript muestra la primera pantalla; con movimiento reducido cambia sin animaciones.
- **(l) Títulos en Barlow 900.** El título "Así arranca tu proyecto." va en Barlow 900, con "proyecto." en Hilo Bold violeta y sin costura. En celular el título mide unos 33,5 px (como en el bosquejo), así que "proyecto." queda en Hilo Bold por debajo de los 48 px de la regla, y no equilibra sus renglones, para cortarse igual que el bosquejo. Los nombres de los pasos van en Barlow 900, de 21 a 46 px (el abierto, más grande).
- **(m) Pasos que se abren solos.** Siempre hay un paso abierto (el primero al cargar). Un paso se abre al pasar el mouse, al llegar con el teclado o al tocarlo, y se cierra el anterior. El abierto lleva una barrita violeta a la izquierda. Sin JavaScript todos los pasos muestran su texto.
- **(n) Transiciones del bosquejo.** Los pasos se abren y cierran en unos 0,3 a 0,45 s, y la pantalla del celular cambia en unos 0,45 a 0,6 s, como en el bosquejo. Con movimiento reducido no hay transiciones.
- **(o) "proyecto." en violeta sobre tinta, un instante.** Al entrar a Proceso desde Servicios, "proyecto." puede verse en violeta sobre tinta mientras el fondo todavía es el de Servicios (al scrollear es un instante; con el scroll quieto o con movimiento reducido se queda), igual que en el bosquejo: aprobado como excepción a "nunca violeta sobre tinta" solo para ese paso. El resto del título sigue el color del fondo, así que se lee.

Aprobadas por la persona el 16/12/2026, solo para Equipo. No valen para otras secciones.

- **(p) Columnas que entran de los costados.** Las columnas de Programación y de Diseño entran desde los costados, corridas e inclinadas (unos 90 px y 3°), cuando se ve un 30 % de cada una; en celular suben desde abajo. Su título sube un poco después. Duran de 0,8 a 1 s, fuera de la regla de 150 a 250 ms. Sin JavaScript se ven quietas desde el inicio; con movimiento reducido no se mueve nada.
- **(q) Contadores que corren.** Los números (6, 8+ y 100%) corren como un cuentakilómetros hasta su valor (unos 2,2 s, un dígito detrás del otro) cuando se ve un 60 % de cada uno, y vuelven a cero al salir de la pantalla. El número final está siempre en la página y es lo que leen los lectores de pantalla; sin JavaScript o con movimiento reducido se ve el número final, quieto.
- **(r) Solo objetos de fieltro.** Desde el 30/12/2026, como en el diseño "wowi-web" (27/12/2026), las columnas muestran solo su objeto de fieltro, más grande y con una sombra suave, sin los círculos con íconos de línea del bosquejo ni la pastilla de color detrás. (La línea "Experiencia en" con los lugares donde trabajó el equipo se sacó el 22/12/2026, como en el diseño "wowi-web final".)
- **(s) "Juntos" en verde sobre crema.** "Juntos" va en Hilo Bold en el verde del bosquejo (`--lime-deep`, #8CC010) sobre crema, aprobado sabiendo que su contraste es bajo (unos 2:1). El resto de la frase va en tinta.

Aprobadas por la persona el 16/12/2026, solo para Opiniones. No valen para otras secciones.

- **(t) Tira de opiniones que se desplaza sola.** Las tarjetas de opiniones forman una tira de lado a lado de la pantalla que avanza sola hacia la izquierda, despacio y sin cortes (una vuelta en 48 s, a ritmo parejo), como en el bosquejo. Para que no se corte, las tarjetas se repiten; las copias son invisibles para los lectores de pantalla y no se alcanzan con el teclado. Se pausa con el mouse encima, con el foco del teclado adentro y fuera de pantalla. Con movimiento reducido queda quieta, alineada a la izquierda. Como en el bosquejo, el rubro de cada opinión va en 15 px (por debajo de los 16 px de la regla), y el título "Lo que dicen de cada proyecto." va en Barlow 900, del mismo tamaño que el de Servicios, en un renglón en compu y sin equilibrar sus renglones en celular, para cortarse igual que el bosquejo.

Aprobadas por la persona el 16/12/2026, solo para Preguntas. No valen para otras secciones.

- **(u) Preguntas como en el bosquejo.** El título "Las dudas más frecuentes." va entero en Barlow 900, sin Hilo, en un renglón en compu y sin equilibrar sus renglones (en celular se corta en dos, como en el bosquejo). Las preguntas van en Barlow 800 de 17 a 18 px y se cortan en renglones como en el bosquejo (sin equilibrarlos). Las preguntas se abren y cierran en 0,5 s y sus colores cambian en 0,3 s, como en el bosquejo (fuera de la regla de 150 a 250 ms); con movimiento reducido no hay transiciones. Al cargar están todas cerradas; un toque abre una y cierra las demás, y un segundo toque la cierra. Sin JavaScript se ven todas las respuestas. La mascota es la pose "Pensando" de Wowi, quieta (mascota actualizada a Wowi el 17/12/2026).

Aprobadas por la persona el 16/12/2026, solo para Contacto. No valen para otras secciones.

- **(v) Contacto como en el diseño "mascota 3".** Contacto sigue el archivo de diseño "mascota 3" en lugar del bosquejo v31: la palabra gigante "Hablemos" de fondo, el título, las tres filas de lo que charlamos al lado de la agenda propia y la franja "¿Preferís escribirnos?".
  - **Título.** "Contanos tu idea." va en Barlow 900, con "tu idea." en Hilo Bold violeta, en un renglón en compu y sin equilibrar sus renglones. En celular el título mide unos 33,5 px, así que "tu idea." queda en Hilo Bold por debajo de los 48 px de la regla.
  - **Punto que late.** Al lado de "30 minutos por videollamada" hay un punto tinta que late (un anillo que se abre y se apaga cada 1,6 s), como en el diseño.
  - **Filas que se corren.** Las tres filas (ícono de fieltro, título y texto) se corren 8 px a la derecha con el mouse encima, en 0,4 s, y su fondo pasa de blanco translúcido a blanco en 0,3 s (fuera de la regla de 150 a 250 ms).
  - **Tarjeta de la agenda.** Blanca, con borde tinta de 2 px y una sombra tinta dura, sin desenfoque, corrida 12 px (8 px en celular).
  - **Medidas por debajo de las reglas (aprobadas por la persona el 16/12/2026).** "30 minutos por videollamada" va en mayúsculas de 13 px, en Barlow 600 (el diseño usa una letra monoespaciada que no cargamos). Las iniciales de los días (L M M J V S D) van en 12 px, en Barlow. Los títulos de la agenda (el mes, "Horarios del…", el resumen de la charla) van en Barlow 800 o 700, de 16 a 24 px, sin Hilo, y "¡Listo!" en Barlow 900 de 40 px, sin Hilo. Los días del calendario miden al menos 44 × 44 px, también en celular.
  - **Íconos de la franja "¿Preferís escribirnos?".** WhatsApp y email llevan íconos de fieltro (unos globitos de chat con costura y un sobre con sello), aprobados por la persona el 23/12/2026. Solo Instagram sigue con el ícono chico de línea del diseño (aprobado por la persona el 16/12/2026), hasta que haya uno de fieltro.
  - **Control anti-robots.** Al enviar la agenda puede aparecer un momento el recuadro de Cloudflare Turnstile ("no soy un robot"), con el aspecto propio de Cloudflare, que no es del diseño. Casi siempre no se ve; su lugar queda reservado para que nada salte.
  - Si los horarios no cargan, la tarjeta deja el mes arriba, dice "No pudimos cargar los horarios. Probá de nuevo en un rato." y ofrece el botón "Reintentar". No hay enlace a otra agenda.
  - Con movimiento reducido no se mueve nada: el punto queda quieto y las filas no se corren. Sin JavaScript se ve todo el texto y la tarjeta dice "Para reservar, activá JavaScript o escribinos.", para usar la franja "¿Preferís escribirnos?" de abajo.

Aprobada por la persona el 22/12/2026, para las palabras gigantes de fondo de la portada ("Nosotros", "Servicios", "Proceso", "Equipo", "Preguntas", "Hablemos").

- **(w) Palabras gigantes que aparecen.** Como en el diseño "wowi-web final", cada palabra gigante aparece suave y sube unos 46 px (0,9 s) cuando su borde de arriba llega a un 86 % del alto de la pantalla, entera y no letra por letra. Aparece una sola vez. Si ya se ve al cargar la página, no se anima. Queda fuera de la regla de 150 a 250 ms. Son decorativas (los lectores de pantalla no las leen); sin JavaScript o con movimiento reducido se ven desde el inicio y no se mueven.

Aprobadas por la persona el 22/12/2026, solo para Servicios. No valen para otras secciones.

- **(x) Tarjetas que se dan vuelta.** Las tres tarjetas de Servicios siguen el diseño "wowi-web final": en el dorso dicen qué incluye cada servicio (una lista con tildes y el mismo botón del frente).
  - **En compu y tablet** la tarjeta gira sobre sí misma (unos 0,85 s, con un rebote chico al final, fuera de la regla de 150 a 250 ms) con el mouse encima, al tocarla o con el botón "Ver qué incluye", y vuelve al frente cuando el mouse sale. Con el teclado, el botón la da vuelta y el foco pasa al dorso, donde aparece "Volver al frente", que solo se ve con el teclado. Sigue valiendo la excepción (h): la tarjeta se levanta un poco con el mouse encima.
  - **En celular**, como en el diseño, las tres tarjetas van juntas y compactas (imagen, botón y título en una fila, sin el texto del frente) y el botón abre la lista debajo de la tarjeta. Sin JavaScript la lista se ve abierta; en compu, sin JavaScript la tarjeta gira solo con el mouse encima.
  - **Medidas por debajo de las reglas.** El botón "Ver qué incluye" es una pastilla tinta de 12,5 px (12 px en celular), en Barlow 700, con un ícono de línea de dos flechas que giran; en celular toda la tarjeta se puede tocar, así que el toque sigue siendo grande. La lista va en Barlow 600 de 15,5 px (15 px en celular), y cada punto lleva un círculo violeta (tinta en la tarjeta lima) con un tilde lima de línea. El nombre del servicio en el dorso va en Hilo Bold de 24 a 30 px, sin equilibrar sus renglones.
  - Con movimiento reducido la tarjeta cambia de lado de golpe, sin girar.

Aprobada por la persona el 30/12/2026, solo para el pie de página.

- **(y) Pie como en el diseño "wowi-web".** El pie sigue el archivo de diseño "wowi-web" (27/12/2026): fondo tinta, el logo en su versión clara (80 px de alto) con una frase debajo, los links a Servicios, Experiencia, Preguntas frecuentes y Contacto, y el © con el año. En celular va todo en una columna.
  - **Frase.** El diseño dice "Diseñamos y programamos páginas web a medida."; como `textos.md` no permite "programamos", va "Hacemos páginas web y tiendas online a medida." (aprobado por la persona el 30/12/2026).
  - **Medidas por debajo de las reglas.** La frase y los links van en Barlow de 15 px (los links en 700, blancos, y lima con el mouse encima, en 0,3 s, fuera de la regla de 150 a 250 ms), y el © en Barlow 500 de 12 px (el diseño usa una letra monoespaciada que no cargamos). Frase y © van en lavanda.
  - **Toques en celular.** En celular cada link mide 44 px de alto, así que quedan más separados que en el diseño.
  - El foco del teclado va en lima, porque el violeta no se ve sobre tinta.

Aprobada por la persona el 31/12/2026, solo para Preguntas. No vale para otras secciones.

- **(aa) Sombra de la mascota en Preguntas.** Como en el diseño "wowi-web" (27/12/2026), debajo de Wowi hay una sombra ovalada y suave en el piso, en tinta, pegada a sus pies y bien difuminada, del mismo tamaño en compu y en celular (como Wowi). Es una excepción a "halos", igual que la sombra del Hero de la excepción (f). Es decorativa y no se mueve.

## Checklist de cada sección

- [ ] Se ve igual que en el bosquejo v31, en 1440 y en 390 px.
- [ ] Sin scroll horizontal; los toques en celular miden al menos 44 × 44 px.
- [ ] Contraste: texto de 4,5:1 o más; texto grande de 3:1 o más.
- [ ] Foco visible con teclado; hover, foco y deshabilitado diseñados.
- [ ] Solo tokens de color y medidas; sin valores sueltos.
- [ ] Nada de la lista "Prohibido".
- [ ] Se lee bien con un texto el doble de largo (por ejemplo, un nombre de rubro largo).
