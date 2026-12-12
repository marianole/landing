import estilos from "./Cosido.module.css";

type Props = {
  /** La palabra cosida. */
  texto: string;
  /** Color de la costura. */
  hilo: "lima" | "arena";
  /** Signo pegado a la palabra (sin costura), por ejemplo el punto final. */
  final?: string;
};

/** Palabra cosida del bosquejo v31: Hilo Regular con la costura de Hilo Puntada encima. */
export function Cosido({ texto, hilo, final = "" }: Props) {
  return (
    <span className={[estilos.cosido, estilos[`hilo-${hilo}`]].join(" ")} data-t={texto}>
      {texto}
      {final}
    </span>
  );
}
