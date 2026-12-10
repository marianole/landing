import { Boton } from "@/components/ui/Boton";
import { Seccion } from "@/components/ui/Seccion";
import { hero } from "@/content/hero";
import { portada } from "@/content/portada";
import estilos from "./Hero.module.css";
import { MascotaHero } from "./MascotaHero";
import { PalabraQueCambia } from "./PalabraQueCambia";

/** Hero de la portada (#inicio). El H1 está completo en el HTML del servidor. */
export function Hero() {
  return (
    <Seccion id="inicio" etiqueta={portada.secciones.inicio} tono="crema" relleno="hero">
      <div className={estilos.puntos} aria-hidden="true" />
      <div className={estilos.grilla}>
        <div>
          <h1 className={estilos.titulo}>
            {hero.titulo.comienzo} <span className="solo-lectores">{hero.titulo.final}</span>
            <span className={estilos.tipeo} aria-hidden="true">
              {hero.frases.map((frase) => (
                <span key={frase} className={estilos.reserva} data-frase={frase} />
              ))}
              <span className={estilos.parche}>
                <PalabraQueCambia frases={hero.frases} className={estilos.palabra} />
              </span>
            </span>
          </h1>
          <p className={estilos.presentacion}>{hero.presentacion}</p>
          <div className={estilos.botones}>
            {hero.botones.map((boton) => (
              <Boton
                key={boton.href}
                href={boton.href}
                icono={boton.icono}
                ancho="completo-en-celular"
              >
                {boton.texto}
              </Boton>
            ))}
          </div>
        </div>
        <MascotaHero
          alt={hero.mascota.alt}
          saludo={hero.mascota.saludo}
          className={estilos.escenario}
        />
      </div>
    </Seccion>
  );
}
