import localFont from "next/font/local";
import { Barlow } from "next/font/google";

export const hilo = localFont({
  src: [
    { path: "../fonts/XXXXHilo-Regular.woff", weight: "400", style: "normal" },
    { path: "../fonts/XXXXHilo-Bold.woff", weight: "700", style: "normal" },
  ],
  variable: "--font-hilo",
  display: "swap",
});

export const hiloPuntada = localFont({
  src: [{ path: "../fonts/XXXXHiloPuntada-Regular.woff", weight: "400", style: "normal" }],
  variable: "--font-hilo-puntada",
  display: "swap",
  preload: false,
});

export const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-barlow",
  display: "swap",
});
