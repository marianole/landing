"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  className?: string;
  children: ReactNode;
};

/**
 * Activa las entradas del bosquejo cuando la sección aparece en pantalla.
 * Pone data-entrada="espera" y después "vista"; el CSS de la sección decide qué se mueve.
 * Sin JavaScript, con movimiento reducido o si ya se ve al cargar, no esconde nada.
 */
export function EntradaAlVer({ className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const caja = elemento.getBoundingClientRect();
    if (caja.top < window.innerHeight && caja.bottom > 0) return;

    elemento.dataset.entrada = "espera";
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        elemento.dataset.entrada = "vista";
        observador.disconnect();
      },
      { threshold: 0.15 },
    );
    observador.observe(elemento);
    return () => {
      observador.disconnect();
      delete elemento.dataset.entrada;
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
