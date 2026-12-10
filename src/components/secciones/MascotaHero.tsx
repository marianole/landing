"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from "react";
import estilos from "./MascotaHero.module.css";

type Props = {
  alt: string;
  saludo: string;
  className?: string;
};

type TipoMimo = "corazones" | "brillos";

type Particula = {
  id: number;
  tipo: TipoMimo;
  texto: string;
  estilo: CSSProperties;
};

/** Los mimos se alternan: primero el globo con corazones, después brillos sin globo. */
const mimos: readonly { conGlobo: boolean; efecto: TipoMimo }[] = [
  { conGlobo: true, efecto: "corazones" },
  { conGlobo: false, efecto: "brillos" },
];

/** Tiempos del bosquejo v31, en milisegundos. */
const tiempos = {
  primerSaludo: 2200,
  cadaSaludo: 7000,
  pausaTrasToque: 4000,
  globo: 1900,
  risaPaso: 150,
  risaPasos: 8,
  particula: 1800,
};

const imagenes = [
  { src: "/img/mascota-saluda.webp", ancho: 572, alto: 640 },
  { src: "/img/mascota-risa-1.webp", ancho: 494, alto: 554 },
  { src: "/img/mascota-risa-2.webp", ancho: 494, alto: 554 },
] as const;

const tamanos = "(max-width: 980px) 300px, 30vw";

function movimientoReducido() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Mascota del Hero (excepción aprobada: copia del bosquejo v31).
 * Flota, saluda sola cada 7 s y al tocarla se ríe y recibe mimos.
 * Con movimiento reducido no flota, no saluda sola y no suelta partículas.
 * El saludo automático no se anuncia; solo se anuncia el globo cuando la persona la toca.
 */
export function MascotaHero({ alt, saludo, className }: Props) {
  const escenarioRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const temporizadores = useRef(new Set<number>());
  const risaRef = useRef<number | undefined>(undefined);
  const globoRef = useRef<number | undefined>(undefined);
  const ultimoToque = useRef(0);
  const vueltaMimo = useRef(0);
  const idParticula = useRef(0);

  const [pose, setPose] = useState(0);
  const [globo, setGlobo] = useState({ texto: "", visible: false });
  const [anuncio, setAnuncio] = useState("");
  const [vueltaManito, setVueltaManito] = useState(0);
  const [particulas, setParticulas] = useState<Particula[]>([]);

  const esperar = useCallback((accion: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      temporizadores.current.delete(id);
      accion();
    }, ms);
    temporizadores.current.add(id);
    return id;
  }, []);

  /** Reinicia una animación de la mascota sin perder el foco del botón. */
  const animar = useCallback((clase: string | undefined) => {
    const boton = botonRef.current;
    if (!boton || !clase) return;
    boton.classList.remove(estilos.mimo ?? "", estilos.saludo ?? "");
    void boton.offsetWidth;
    boton.classList.add(clase);
  }, []);

  const mostrarGlobo = useCallback(
    (texto: string) => {
      window.clearTimeout(globoRef.current);
      setGlobo({ texto, visible: true });
      globoRef.current = esperar(() => setGlobo((g) => ({ ...g, visible: false })), tiempos.globo);
    },
    [esperar],
  );

  const reir = useCallback(() => {
    window.clearInterval(risaRef.current);
    let paso = 0;
    setPose(1);
    risaRef.current = window.setInterval(() => {
      paso += 1;
      if (paso >= tiempos.risaPasos) {
        window.clearInterval(risaRef.current);
        setPose(0);
        return;
      }
      setPose(paso % 2 ? 2 : 1);
    }, tiempos.risaPaso);
  }, []);

  const soltarParticulas = useCallback(
    (tipo: TipoMimo) => {
      const escenario = escenarioRef.current;
      const boton = botonRef.current;
      if (!escenario || !boton) return;
      const r = escenario.getBoundingClientRect();
      const m = boton.getBoundingClientRect();
      const brillos = tipo === "brillos";
      const cantidad = brillos ? 16 : 7;
      const nuevas: Particula[] = [];
      for (let k = 0; k < cantidad; k++) {
        const angulo = Math.random() * Math.PI * 2;
        const radio = brillos ? 80 + Math.random() * 90 : 0;
        const dx = brillos ? Math.cos(angulo) * radio : (Math.random() - 0.5) * 90;
        const dy = brillos ? Math.sin(angulo) * radio : -150;
        const conColor = brillos || k % 3 === 2;
        idParticula.current += 1;
        nuevas.push({
          id: idParticula.current,
          tipo,
          texto: brillos ? (["✦", "✧", "✦", "⋆"][k % 4] ?? "✦") : (["♥", "♥", "✦"][k % 3] ?? "♥"),
          estilo: {
            left: `${m.left - r.left + m.width * (brillos ? 0.5 : 0.3 + Math.random() * 0.4)}px`,
            top: `${m.top - r.top + m.height * (brillos ? 0.35 : 0.25)}px`,
            animationDelay: `${k * (brillos ? 25 : 70)}ms`,
            color: conColor ? (k % 2 ? "var(--lima)" : "var(--mascota-brillo)") : undefined,
            "--dx": `${dx.toFixed(0)}px`,
            "--dy": `${dy.toFixed(0)}px`,
          } as CSSProperties,
        });
      }
      const ids = new Set(nuevas.map((p) => p.id));
      setParticulas((actuales) => [...actuales, ...nuevas]);
      esperar(
        () => setParticulas((actuales) => actuales.filter((p) => !ids.has(p.id))),
        tiempos.particula,
      );
    },
    [esperar],
  );

  function darMimo() {
    ultimoToque.current = Date.now();
    const mimo = mimos[vueltaMimo.current % mimos.length] ?? mimos[0];
    vueltaMimo.current += 1;
    reir();
    if (mimo?.conGlobo) {
      mostrarGlobo(saludo);
      setAnuncio(saludo);
    } else {
      window.clearTimeout(globoRef.current);
      setGlobo((g) => ({ ...g, visible: false }));
      setAnuncio("");
    }
    if (movimientoReducido()) return;
    animar(estilos.mimo);
    if (mimo) soltarParticulas(mimo.efecto);
  }

  useEffect(() => {
    const pendientes = temporizadores.current;

    function saludar() {
      if (movimientoReducido() || Date.now() - ultimoToque.current < tiempos.pausaTrasToque) return;
      animar(estilos.saludo);
      setVueltaManito((v) => v + 1);
      mostrarGlobo(saludo);
    }

    esperar(saludar, tiempos.primerSaludo);
    const intervalo = window.setInterval(saludar, tiempos.cadaSaludo);
    return () => {
      window.clearInterval(intervalo);
      window.clearInterval(risaRef.current);
      pendientes.forEach((id) => window.clearTimeout(id));
      pendientes.clear();
    };
  }, [animar, esperar, mostrarGlobo, saludo]);

  function alTerminarAnimacion(evento: AnimationEvent<HTMLButtonElement>) {
    if (evento.target !== evento.currentTarget) return;
    evento.currentTarget.classList.remove(estilos.mimo ?? "", estilos.saludo ?? "");
  }

  return (
    <div ref={escenarioRef} className={[estilos.escenario, className].filter(Boolean).join(" ")}>
      <div className={estilos.circulo} aria-hidden="true" />
      <button
        ref={botonRef}
        type="button"
        className={estilos.mascota}
        onClick={darMimo}
        onAnimationEnd={alTerminarAnimacion}
      >
        {imagenes.map((imagen, i) => (
          <Image
            key={imagen.src}
            src={imagen.src}
            width={imagen.ancho}
            height={imagen.alto}
            alt={i === 0 ? alt : ""}
            sizes={tamanos}
            preload={i === 0}
            className={[estilos.imagen, pose === i ? undefined : estilos.oculta]
              .filter(Boolean)
              .join(" ")}
          />
        ))}
      </button>
      <span
        className={[estilos.globo, globo.visible ? estilos.globoVisible : undefined]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      >
        {globo.texto}
      </span>
      <span className="solo-lectores" aria-live="polite">
        {anuncio}
      </span>
      {vueltaManito > 0 ? (
        <span key={vueltaManito} className={estilos.manito} aria-hidden="true">
          👋
        </span>
      ) : null}
      {particulas.map((p) => (
        <span
          key={p.id}
          className={[estilos.particula, p.tipo === "brillos" ? estilos.brillo : undefined]
            .filter(Boolean)
            .join(" ")}
          style={p.estilo}
          aria-hidden="true"
        >
          {p.texto}
        </span>
      ))}
    </div>
  );
}
