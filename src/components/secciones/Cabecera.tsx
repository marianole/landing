import { Boton } from "@/components/ui/Boton";
import { site } from "@/config/site";
import { cabecera } from "@/content/cabecera";
import estilos from "./Cabecera.module.css";
import { CabeceraOcultable } from "./CabeceraOcultable";

export function Cabecera() {
  return (
    <CabeceraOcultable className={estilos.cabecera}>
      <div className={estilos.barra}>
        <a href={cabecera.inicio.href} className={estilos.logo}>
          <span className={estilos.punto} aria-hidden="true" />
          {site.nombre}
          <span className="solo-lectores">, {cabecera.inicio.etiqueta}</span>
        </a>
        <nav aria-label={cabecera.navegacion} className={estilos.navegacion}>
          {cabecera.enlaces.map((enlace) => (
            <a key={enlace.href} href={enlace.href} className={estilos.enlace}>
              {enlace.texto}
            </a>
          ))}
        </nav>
        <Boton href={cabecera.boton.href} tamano="chico">
          {cabecera.boton.texto}
        </Boton>
      </div>
    </CabeceraOcultable>
  );
}
