"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

/** A partir de acá se puede esconder al bajar (como en el bosquejo). */
const umbral = 300;

/**
 * El <header> del encabezado: se esconde al bajar y vuelve al subir.
 * Sin JavaScript queda visible. No se esconde con el foco adentro ni con movimiento reducido.
 */
export function CabeceraOcultable({ className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [oculta, setOculta] = useState(false);

  useEffect(() => {
    const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ultimoY = window.scrollY;

    function alScrollear() {
      const y = window.scrollY;
      const focoAdentro = ref.current?.contains(document.activeElement) ?? false;
      setOculta(y > ultimoY && y > umbral && !focoAdentro && !movimientoReducido.matches);
      ultimoY = y;
    }

    function alEnfocar() {
      setOculta(false);
    }

    const cabecera = ref.current;
    window.addEventListener("scroll", alScrollear, { passive: true });
    cabecera?.addEventListener("focusin", alEnfocar);
    return () => {
      window.removeEventListener("scroll", alScrollear);
      cabecera?.removeEventListener("focusin", alEnfocar);
    };
  }, []);

  return (
    <header ref={ref} className={className} data-oculta={oculta ? "true" : undefined}>
      {children}
    </header>
  );
}
