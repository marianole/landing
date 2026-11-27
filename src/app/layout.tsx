import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site, urlDelSitio } from "@/config/site";
import { barlow, hilo, hiloPuntada } from "./fuentes";
import "@/styles/tokens.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: urlDelSitio(),
  title: `Inicio · ${site.nombre}`,
  description: site.descripcion,
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-AR" className={`${hilo.variable} ${hiloPuntada.variable} ${barlow.variable}`}>
      <body>{children}</body>
    </html>
  );
}
