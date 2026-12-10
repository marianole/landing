import { Cabecera } from "@/components/secciones/Cabecera";
import { Hero } from "@/components/secciones/Hero";
import { Pie } from "@/components/secciones/Pie";
import { Seccion } from "@/components/ui/Seccion";
import { portada } from "@/content/portada";

const { secciones } = portada;

export default function Portada() {
  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Seccion
          id="conocenos"
          etiqueta={secciones.conocenos}
          tono="violeta"
          franja="lima"
          alto="chico"
        />
        <Seccion
          id="servicios"
          etiqueta={secciones.servicios}
          tono="tinta"
          franja="violeta"
          alto="grande"
        />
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
