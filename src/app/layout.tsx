import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site, siteUrl } from "@/config/site";
import { barlow, hilo, hiloPuntada } from "./fonts";
import "@/styles/tokens.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: `Inicio · ${site.name}`,
  description: site.description,
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="es-AR" className={`${hilo.variable} ${hiloPuntada.variable} ${barlow.variable}`}>
      <body>{children}</body>
    </html>
  );
}
