import estilos from "./Boton.module.css";

export type IconoBoton = "derecha" | "abajo";

type Props = {
  href: string;
  children: string;
  /**
   * "chico" achica el botón; en celular queda solo la flecha (el nombre sigue para lectores).
   * "tarjeta" es el tamaño de los botones dentro de las tarjetas de Servicios.
   */
  tamano?: "normal" | "chico" | "tarjeta";
  /** "tinta" es para fondos lima, donde el violeta pierde fuerza. */
  color?: "violeta" | "tinta";
  /** Hacia dónde apunta la flecha. */
  icono?: IconoBoton;
  /** "completo-en-celular" ocupa todo el ancho en pantallas de 700 px o menos. */
  ancho?: "normal" | "completo-en-celular";
};

const trazos: Record<IconoBoton, string> = {
  derecha: "M5 12h14M13 6l6 6-6 6",
  abajo: "M12 5v14M6 13l6 6 6-6",
};

/** Botón principal: violeta (o tinta) con la flecha en lima. */
export function Boton({
  href,
  children,
  tamano = "normal",
  icono = "derecha",
  ancho = "normal",
  color = "violeta",
}: Props) {
  const chico = tamano === "chico";
  const clases = [
    estilos.boton,
    chico ? estilos.chico : undefined,
    tamano === "tarjeta" ? estilos.tarjeta : undefined,
    color === "tinta" ? estilos.tinta : undefined,
    ancho === "completo-en-celular" ? estilos.completoEnCelular : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a href={href} className={clases} aria-label={chico ? children : undefined}>
      <span className={estilos.texto}>{children}</span>
      <span className={estilos.flecha} aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={trazos[icono]} />
        </svg>
      </span>
    </a>
  );
}
