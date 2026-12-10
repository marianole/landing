"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore, type FocusEvent } from "react";
import type { EscenaConocenos } from "@/content/conocenos";
import estilos from "./HistoriaConocenos.module.css";

type Props = {
  escenas: readonly EscenaConocenos[];
  /** Nombre de cada punto, en el mismo orden que las escenas. */
  etiquetas: readonly string[];
};

/** Cada cuánto pasa sola a la siguiente escena, como en el bosquejo v31. */
const cadaEscena = 3600;

const consulta = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const mq = window.matchMedia(consulta);
  mq.addEventListener("change", avisar);
  return () => mq.removeEventListener("change", avisar);
}

/**
 * Historia de Conocenos: una escena por vez, con la mascota y un globo.
 * Excepción aprobada a diseno.md: las escenas pasan solas cada 3,6 s y la mascota entra
 * con rebote, como en el bosquejo. Se pausa con el mouse encima o con el foco adentro.
 * Con movimiento reducido no pasa sola: se elige con los puntos.
 */
export function HistoriaConocenos({ escenas, etiquetas }: Props) {
  const [activa, setActiva] = useState(0);
  const [pausada, setPausada] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  const reducido = useSyncExternalStore(
    suscribirMovimiento,
    () => window.matchMedia(consulta).matches,
    () => true,
  );
  const total = escenas.length;

  useEffect(() => {
    if (pausada || reducido || total < 2) return;
    const id = window.setTimeout(() => setActiva((a) => (a + 1) % total), cadaEscena);
    return () => window.clearTimeout(id);
  }, [activa, pausada, reducido, total, vuelta]);

  function elegir(indice: number) {
    setActiva(indice);
    setVuelta((v) => v + 1);
  }

  function alSalirFoco(evento: FocusEvent<HTMLDivElement>) {
    if (!evento.currentTarget.contains(evento.relatedTarget)) setPausada(false);
  }

  return (
    <div
      className={estilos.historia}
      onMouseEnter={() => setPausada(true)}
      onMouseLeave={() => setPausada(false)}
      onFocus={() => setPausada(true)}
      onBlur={alSalirFoco}
    >
      <div className={estilos.circulo} aria-hidden="true" />
      {escenas.map((escena, i) => {
        const visible = i === activa;
        const izquierda = i === total - 1;
        return (
          <div
            key={escena.titulo}
            className={[
              estilos.escena,
              visible ? estilos.activa : undefined,
              izquierda ? estilos.izquierda : undefined,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-hidden={!visible}
            inert={!visible}
          >
            <Image
              src={escena.imagen.src}
              width={escena.imagen.ancho}
              height={escena.imagen.alto}
              alt=""
              sizes={`${Math.ceil((300 * escena.imagen.ancho) / escena.imagen.alto)}px`}
              className={estilos.mascota}
            />
            <p className={estilos.globo}>
              <strong className={estilos.globoTitulo}>{escena.titulo}</strong>
              <span className={estilos.globoTexto}>{escena.texto}</span>
            </p>
          </div>
        );
      })}
      <div className={estilos.puntos}>
        {escenas.map((escena, i) => (
          <button
            key={escena.titulo}
            type="button"
            className={estilos.punto}
            aria-label={etiquetas[i]}
            aria-pressed={i === activa}
            onClick={() => elegir(i)}
          />
        ))}
      </div>
    </div>
  );
}
