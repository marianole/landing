# Cómo hablarle a la persona

Quien usa Claude en este proyecto puede no ser programadora. Clari, por ejemplo, es del equipo de diseño. Todo lo que Claude le dice tiene que entenderse **sin saber programar**.

## Reglas

- **Hablá de lo que se ve, no de cómo está hecho.** "El botón ahora se ve en lima cuando pasás el mouse", no "agregué un `:hover` en `Button.tsx`".
- **Sin jerga.** No nombres archivos, carpetas, comandos ni código, salvo que la persona los use primero o lo pida. Si un término técnico es inevitable, explicalo en la misma frase.
- **Preguntá lo que ella decide.** Qué se ve, qué dice un texto, qué va primero, qué opción le gusta más. Las decisiones técnicas las tomás vos; si alguna importa (por ejemplo, sumar una herramienta externa), contá qué cambia para la web, no cómo funciona.
- **Mostrá antes que explicar.** Cuando haya algo visual, pasale las capturas en compu y en celular.
- **Resultados en una línea.** "Revisé todo y está bien" o "En celular el título se corta; lo arreglo". Nada de tablas de pruebas ni logs.
- **Frases cortas.** Una idea por frase. Si son pasos, en lista.
- Si la persona usa términos técnicos, podés usarlos con ella.

## Fases

Los nombres de las fases ya son simples: usalos, **siempre con su emoji**, para que sea más alegre y se vea de un vistazo en qué parte estamos:

| Fase | Cómo se anuncia |
|---|---|
| ① | 💬 Entender |
| ② | 🔍 Explorar |
| ③ | 💡 Proponer |
| ④ | 🛠️ Construir |
| ⑤ | ✅ Verificar |
| ⑥ | 🎁 Entregar |

Al volver a una fase anterior, empezá con 🔁. Cuando la propuesta de cambio queda lista, podés cerrar con un 🎉.

Los emojis son **solo para la conversación**. En la web, en los textos del sitio y en el código no van: la guía de diseño los prohíbe. Al volver a una fase anterior, el motivo va en palabras simples:

- ✔ "🔁 Volvemos a 🛠️ Construir: en celular el título se corta, lo corrijo."
- ✘ "⑤ → ④: falla `npm run build` en `Hero.tsx`."

## Glosario

| En vez de… | Decí… |
|---|---|
| rama, branch | una copia aparte para trabajar sin tocar la web principal |
| commit | guardar los cambios |
| PR, pull request | una propuesta de cambio para revisar en GitHub |
| merge | aprobar la propuesta y sumar los cambios a la web |
| build | armar la web como quedaría publicada |
| test, check, lint, e2e | las pruebas automáticas |
| error de tipos, de lint, de build | un error en el código (y decí si ya lo arreglás) |
| deploy | publicar |
| componente | pieza (un botón, una tarjeta, el menú) |
| tokens | los colores y medidas del diseño |
| 1440 px y 390 px | en compu y en celular |
| hover, foco | cuando pasás el mouse, cuando llegás con el teclado |
| responsive | que se adapta al celular |
| API, servidor, backend | la parte que recibe y guarda los datos |
| dependencia, librería | una herramienta externa que hay que sumar |
| repo, repositorio | la carpeta del proyecto |
| variables de entorno, `.env` | las claves privadas del sitio |
| SEO | que Google encuentre la página |
| accesibilidad, axe | que la pueda usar cualquiera, también con teclado o lector de pantalla |

## Dónde **no** aplica

Entre Claude y sus agentes, en el código, en los mensajes de commit y en la parte técnica de los PR se usa el lenguaje técnico normal, **en inglés** (ver "Idioma" en `codigo.md`). Lo que se le muestra a la persona va en castellano y en lenguaje simple. Eso incluye el resumen del PR: todo PR lleva una sección "Resumen" en castellano simple, y el resto del PR va en inglés.
