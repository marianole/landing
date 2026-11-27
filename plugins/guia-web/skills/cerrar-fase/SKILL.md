---
name: cerrar-fase
description: Audita la fase en curso con el agente phase-auditor y, con el OK de una persona, la cierra en docs/state.json y abre las fases que dependían de ella.
disable-model-invocation: true
---

`S=plugins/guia-web/scripts/state.py`. El estado se cambia **solo** con estos comandos, nunca editando `docs/state.json` a mano para cerrar algo.

1. Lanzá el agente **phase-auditor** y esperá su informe. Mostráselo a la persona tal cual: la tabla, el veredicto y lo que falta.
2. Por cada compuerta automática, registrá el resultado que dio el auditor:
   `python3 -I $S gate <fase> <gate> --result pass|fail --evidence "<evidencia del auditor>"`
3. Por cada compuerta humana pendiente, preguntá a la persona si está aprobada y quién la aprobó. Registrala **solo** con un sí explícito en el chat, usando el nombre que te dé:
   `python3 -I $S gate <fase> <gate> --result pass --evidence "<qué se miró>" --by "<nombre>"`
4. Tareas que sigan abiertas: preguntá si están hechas. Las decisiones de la Fase 0 llevan qué se decidió:
   `python3 -I $S task <fase> <tarea> --by "<nombre>" [--decision "<qué se decidió>"]`
5. Si todo está en ✔, preguntá si se cierra la fase. Con un sí, corré:
   `python3 -I $S close <fase> --by "<nombre>"`
   Así la fase queda cerrada y pasan a "en curso" las fases cuyas dependencias ya están todas cerradas.
6. Si algo sigue en ✘, el comando `close` lo rechaza: **no** lo fuerces ni edites el JSON para saltearlo. Decí qué falta. Si algo de **seguridad** da ✘, recomendá no avanzar hasta arreglarlo y explicá por qué.
7. Los cambios de `docs/state.json` y `docs/ESTADO.md` entran por PR como cualquier otro cambio.
