import { Cabecera } from "@/components/secciones/Cabecera";
import { Conocenos } from "@/components/secciones/Conocenos";
import { Hero } from "@/components/secciones/Hero";
import { Pie } from "@/components/secciones/Pie";
import { Servicios } from "@/components/secciones/Servicios";
import { Seccion } from "@/components/ui/Seccion";
import { portada } from "@/content/portada";

const { secciones } = portada;

export default function Portada() {
  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Conocenos />
        <Servicios />
        <Seccion
          id="proceso"
          etiqueta={secciones.proceso}
          tono="lima-suave"
          franja="violeta"
          alto="medio"
        />
        <Seccion
          id="experiencia"
          etiqueta={secciones.experiencia}
          tono="violeta"
          franja="lima"
          alto="extra"
        />
        <Seccion
          id="preguntas"
          etiqueta={secciones.preguntas}
          tono="blanco"
          franja="violeta"
          alto="medio"
        />
        <Seccion
          id="contacto"
          etiqueta={secciones.contacto}
          tono="lima"
          franja="tinta"
          alto="grande"
        />
      </main>
      <Pie />
    </>
  );
}
