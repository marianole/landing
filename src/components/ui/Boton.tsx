import estilos from "./Boton.module.css";

type Props = {
  href: string;
  children: string;
  /** "chico" achica el botón; en celular queda solo la flecha (el nombre sigue para lectores). */
  tamano?: "normal" | "chico";
};

/** Botón principal: violeta con la flecha en lima. */
export function Boton({ href, children, tamano = "normal" }: Props) {
  const chico = tamano === "chico";
  const clases = [estilos.boton, chico ? estilos.chico : undefined].filter(Boolean).join(" ");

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
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </a>
  );
}
