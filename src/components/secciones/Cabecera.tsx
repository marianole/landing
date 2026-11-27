import { portada } from "@/content/portada";
import estilos from "./Cabecera.module.css";

export function Cabecera() {
  return (
    <header className={estilos.cabecera}>
      <nav aria-label={portada.navegacion} className={estilos.navegacion} />
    </header>
  );
}
