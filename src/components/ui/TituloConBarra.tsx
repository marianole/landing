import type { ReactNode } from "react";
import estilos from "./TituloConBarra.module.css";

type Props = {
  className?: string;
  children: ReactNode;
};

/** Título de sección (H2) con la barra lima debajo, como en el bosquejo v31. */
export function TituloConBarra({ className, children }: Props) {
  return <h2 className={[estilos.titulo, className].filter(Boolean).join(" ")}>{children}</h2>;
}
