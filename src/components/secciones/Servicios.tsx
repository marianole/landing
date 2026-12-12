import Image from "next/image";
import type { CSSProperties } from "react";
import { Boton } from "@/components/ui/Boton";
import { Cosido } from "@/components/ui/Cosido";
import { PalabraGigante } from "@/components/ui/PalabraGigante";
import { Seccion } from "@/components/ui/Seccion";
import { TituloConBarra } from "@/components/ui/TituloConBarra";
import { portada } from "@/content/portada";
import { servicios } from "@/content/servicios";
import { EntradaAlVer } from "./EntradaAlVer";
import estilos from "./Servicios.module.css";

const { titulo } = servicios;

/** Alto máximo de las imágenes en compu (`--tarjeta-imagen-max`), para pedir el tamaño justo. */
const altoImagen = 160;

/** Sección Servicios de la portada. Título y textos van completos en el HTML del servidor. */
export function Servicios() {
  return (
    <Seccion
      id="servicios"
      etiqueta={portada.secciones.servicios}
      tono="tinta"
      franja="violeta"
      relleno="gigante"
    >
      <EntradaAlVer className={estilos.raiz}>
        <PalabraGigante texto={servicios.fondo} tono="arena" />
        <div className={estilos.cabeza}>
          <TituloConBarra className={estilos.titulo}>
            {titulo.palabras.map((palabra, i) => (
              <span key={palabra}>
                <span className={estilos.palabra}>
                  <span className={estilos.entraPalabra} style={{ "--i": i } as CSSProperties}>
                    {palabra}
                  </span>
                </span>{" "}
              </span>
            ))}
            <span className={estilos.palabra}>
              <span
                className={estilos.entraPalabra}
                style={{ "--i": titulo.palabras.length } as CSSProperties}
              >
                {titulo.destacado.comienzo}{" "}
                <Cosido
                  texto={titulo.destacado.cosido}
                  hilo="arena"
                  final={titulo.destacado.final}
                />
              </span>
            </span>
          </TituloConBarra>
          <p className={[estilos.bajada, estilos.entra, estilos.retraso1].join(" ")}>
            {servicios.bajada}
          </p>
        </div>
        <div className={estilos.grilla}>
          {servicios.tarjetas.map((tarjeta, i) => (
            <article
              key={tarjeta.boton.texto}
              className={[
                estilos.tarjeta,
                tarjeta.tono === "lima" ? estilos.lima : undefined,
                estilos.entra,
              ]
                .filter(Boolean)
                .join(" ")}
              style={{ "--retraso": `${i * 0.1}s` } as CSSProperties}
            >
              <div className={estilos.visual}>
                <Image
                  src={tarjeta.imagen.src}
                  width={tarjeta.imagen.ancho}
                  height={tarjeta.imagen.alto}
                  alt={tarjeta.imagen.alt}
                  sizes={`${Math.ceil((altoImagen * tarjeta.imagen.ancho) / tarjeta.imagen.alto)}px`}
                  className={estilos.imagen}
                />
              </div>
              <h3 className={estilos.tarjetaTitulo}>
                {tarjeta.titulo.comienzo}{" "}
                <span className={estilos.resaltado}>{tarjeta.titulo.resaltado}</span>
              </h3>
              <p className={estilos.texto}>
                {tarjeta.texto.antes}
                <span className={estilos.subrayado}>{tarjeta.texto.subrayado}</span>
                {tarjeta.texto.despues}
              </p>
              <div className={estilos.boton}>
                <Boton
                  href={tarjeta.boton.href}
                  tamano="tarjeta"
                  color={tarjeta.tono === "lima" ? "tinta" : "violeta"}
                >
                  {tarjeta.boton.texto}
                </Boton>
              </div>
            </article>
          ))}
        </div>
      </EntradaAlVer>
    </Seccion>
  );
}
