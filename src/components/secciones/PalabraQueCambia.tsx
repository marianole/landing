"use client";

import { useEffect, useState } from "react";

type Props = {
  /** La última frase es la que se ve al cargar y sin JavaScript. */
  frases: readonly string[];
  className?: string;
};

/** Tiempos del tipeo del bosquejo v31, en milisegundos. */
const tiempos = { escribir: 75, borrar: 38, pausaLlena: 1700, pausaVacia: 300 };

/**
 * La palabra que cambia del Hero, con el tipeo del bosquejo.
 * Arranca con la última frase completa. Con movimiento reducido no cambia.
 * Es solo visual: el texto para lectores está completo en el H1.
 */
export function PalabraQueCambia({ frases, className }: Props) {
  const ultima = frases.length - 1;
  const [texto, setTexto] = useState(frases[ultima] ?? "");

  useEffect(() => {
    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let temporizador: number | undefined;
    let indice = ultima;
    let letras = frases[ultima]?.length ?? 0;
    let borrando = true;

    function paso() {
      const frase = frases[indice] ?? "";
      if (!borrando) {
        letras += 1;
        setTexto(frase.slice(0, letras));
        if (letras >= frase.length) {
          borrando = true;
          temporizador = window.setTimeout(paso, tiempos.pausaLlena);
          return;
        }
        temporizador = window.setTimeout(paso, tiempos.escribir);
        return;
      }
      letras -= 1;
      setTexto(frase.slice(0, letras));
      if (letras <= 0) {
        borrando = false;
        indice = (indice + 1) % frases.length;
        temporizador = window.setTimeout(paso, tiempos.pausaVacia);
        return;
      }
      temporizador = window.setTimeout(paso, tiempos.borrar);
    }

    function detener() {
      window.clearTimeout(temporizador);
      temporizador = undefined;
      indice = ultima;
      letras = frases[ultima]?.length ?? 0;
      borrando = true;
      setTexto(frases[ultima] ?? "");
    }

    function arrancar() {
      if (movimientoReducido.matches) return;
      temporizador = window.setTimeout(paso, tiempos.pausaLlena);
    }

    function alCambiarPreferencia() {
      detener();
      arrancar();
    }

    arrancar();
    movimientoReducido.addEventListener("change", alCambiarPreferencia);
    return () => {
      window.clearTimeout(temporizador);
      movimientoReducido.removeEventListener("change", alCambiarPreferencia);
    };
  }, [frases, ultima]);

  return <span className={className}>{texto}</span>;
}
