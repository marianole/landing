import type { ReactNode } from "react";
import estilos from "./Seccion.module.css";

export type TonoSeccion = "crema" | "blanco" | "violeta" | "tinta" | "lima-suave" | "lima";
export type FranjaSeccion = "lima" | "violeta" | "tinta";
export type AltoSeccion = "chico" | "medio" | "grande" | "extra";
export type RellenoSeccion = "normal" | "hero" | "gigante";

type Props = {
  id: string;
  /** Nombre de la sección para lectores de pantalla. */
  etiqueta: string;
  tono: TonoSeccion;
  /** Color de la franja superior. Sin franja si no se indica. */
  franja?: FranjaSeccion;
  /** Altura mínima, parecida a la del bosquejo. */
  alto?: AltoSeccion;
  /**
   * "hero" deja lugar arriba para el encabezado fijo, con el relleno del bosquejo.
   * "gigante" achica el relleno de arriba: la palabra gigante de fondo ocupa ese lugar.
   */
  relleno?: RellenoSeccion;
  children?: ReactNode;
};

export function Seccion({ id, etiqueta, tono, franja, alto, relleno = "normal", children }: Props) {
  const clases = [
    estilos.seccion,
    estilos[`tono-${tono}`],
    franja ? estilos[`franja-${franja}`] : undefined,
    alto ? estilos[`alto-${alto}`] : undefined,
    relleno === "normal" ? undefined : estilos[`relleno-${relleno}`],
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id={id} aria-label={etiqueta} className={clases}>
      <div className={estilos.contenedor}>{children}</div>
    </section>
  );
}
