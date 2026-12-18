import type { Metadata } from "next";
import {
  Caveat,
  Fraunces,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-handwriting",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "La Correspondencia de Santa | Buzón del Polo Norte",
  description:
    "Escribe tu carta a Santa Claus y recibe una postal navideña directamente desde el taller del Polo Norte.",
};

/** Layout raíz que inyecta las tipografías Google y los metadatos en español. */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${caveat.variable}`}
    >
      <body className="antialiased selection:bg-amber-200 selection:text-stone-900">
        {children}
      </body>
    </html>
  );
}
