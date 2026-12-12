import type { CSSProperties } from "react";
import estilos from "./PalabraGigante.module.css";

type Props = {
  /** La palabra de fondo (decorativa: no se lee). Se muestra en mayúsculas. */
  texto: string;
  /** Color de la palabra, según el fondo de la sección. */
  tono: "blanco" | "arena";
};

/**
 * Palabra gigante de fondo de las secciones del bosquejo v31.
 * Ocupa el ancho del contenedor más cercano con `container-type: inline-size`; la sección
 * indica el ancho de su palabra con la variable `--gigante-proporcion`.
 * Sus letras caen al aparecer si está dentro de `EntradaAlVer`.
 */
export function PalabraGigante({ texto, tono }: Props) {
  return (
    <div className={[estilos.gigante, estilos[`tono-${tono}`]].join(" ")} aria-hidden="true">
      {Array.from(texto).map((letra, i) => (
        <span key={`${letra}-${i}`} className={estilos.letra} style={{ "--i": i } as CSSProperties}>
          {letra}
        </span>
      ))}
    </div>
  );
}
