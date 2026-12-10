import type { CSSProperties } from "react";
import { Seccion } from "@/components/ui/Seccion";
import { conocenos } from "@/content/conocenos";
import { portada } from "@/content/portada";
import estilos from "./Conocenos.module.css";
import { EntradaAlVer } from "./EntradaAlVer";
import { HistoriaConocenos } from "./HistoriaConocenos";

const { titulo, subtitulo } = conocenos;

/** Sección Conocenos de la portada. Título y textos van completos en el HTML del servidor. */
export function Conocenos() {
  const etiquetas = conocenos.escenas.map((escena, i) => conocenos.verEscena(i + 1, escena.titulo));

  return (
    <Seccion
      id="conocenos"
      etiqueta={portada.secciones.conocenos}
      tono="violeta"
      franja="lima"
      relleno="gigante"
    >
      <EntradaAlVer className={estilos.raiz}>
        <div className={estilos.gigante} aria-hidden="true">
          {Array.from(conocenos.fondo).map((letra, i) => (
            <span
              key={`${letra}-${i}`}
              className={estilos.letra}
              style={{ "--i": i } as CSSProperties}
            >
              {letra}
            </span>
          ))}
        </div>
        <div className={estilos.grilla}>
          <div>
            <h2 className={[estilos.titulo, estilos.entra].join(" ")}>
              <span className={estilos.cosido} data-t={titulo.cosido}>
                {titulo.cosido}
              </span>{" "}
              {titulo.resto}
            </h2>
            <p className={[estilos.subtitulo, estilos.entra, estilos.retraso1].join(" ")}>
              {subtitulo.comienzo}{" "}
              <span className={estilos.sinCorte}>
                <em className={estilos.destacado}>
                  {subtitulo.destacado}
                  <svg
                    className={estilos.subrayado}
                    viewBox="0 0 300 30"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M4 20 C 60 6, 120 26, 180 12 S 270 8, 296 18" />
                  </svg>
                </em>
                ,
              </span>{" "}
              {subtitulo.final}
            </p>
            <p className={[estilos.bajada, estilos.entra, estilos.retraso2].join(" ")}>
              {conocenos.bajada}
            </p>
          </div>
          <div className={[estilos.historia, estilos.entra, estilos.retraso1].join(" ")}>
            <HistoriaConocenos escenas={conocenos.escenas} etiquetas={etiquetas} />
          </div>
        </div>
      </EntradaAlVer>
    </Seccion>
  );
}
