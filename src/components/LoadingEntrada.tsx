"use client";

import { useEffect, useState } from "react";
import { EscudoSanta } from "@/components/EscudoSanta";

interface LoadingEntradaProps {
  onFinalizar: () => void;
  onIniciarMusica: () => void;
}

const DURACION_ENTRADA_MS = 1550;
const DURACION_SALIDA_MS = 450;

/** Pantalla de bienvenida animada con aurora boreal, escudo giratorio y trineo en progreso. */
export function LoadingEntrada({
  onFinalizar,
  onIniciarMusica,
}: LoadingEntradaProps) {
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    onIniciarMusica();

    const prefiereSinMovimiento = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefiereSinMovimiento) {
      onFinalizar();
      return;
    }

    const timerSalida = setTimeout(() => {
      setSaliendo(true);
    }, DURACION_ENTRADA_MS);

    const timerFin = setTimeout(() => {
      onFinalizar();
    }, DURACION_ENTRADA_MS + DURACION_SALIDA_MS);

    return () => {
      clearTimeout(timerSalida);
      clearTimeout(timerFin);
    };
  }, [onFinalizar, onIniciarMusica]);

  function manejarOmitir() {
    onIniciarMusica();
    setSaliendo(true);
    setTimeout(onFinalizar, 250);
  }

  return (
    <div
      role="status"
      aria-live="polite"
      onPointerDown={onIniciarMusica}
      onKeyDown={onIniciarMusica}
      style={{
        backgroundImage:
          "linear-gradient(to bottom, rgba(12, 27, 42, 0.78), rgba(19, 56, 39, 0.80), rgba(69, 10, 10, 0.88)), url('/images/fondo-navideno.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center text-amber-50 transition-all duration-500 ${
        saliendo ? "pointer-events-none scale-105 opacity-0" : "opacity-100"
      }`}
    >
      {/* Aurora boreal navideña animada */}
      <div
        aria-hidden="true"
        className="aurora-ondas pointer-events-none absolute -top-24 left-1/2 h-80 w-[130%] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500/25 via-amber-400/20 to-red-600/25 blur-3xl"
      />

      {/* Estrellas parpadeantes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className="estrella-parpadeo absolute top-[18%] left-[16%] text-lg text-amber-200">
          ✦
        </span>
        <span
          className="estrella-parpadeo absolute top-[24%] right-[20%] text-xl text-amber-300"
          style={{ animationDelay: "0.5s" }}
        >
          ✦
        </span>
        <span
          className="estrella-parpadeo absolute bottom-[24%] left-[24%] text-base text-amber-100"
          style={{ animationDelay: "0.9s" }}
        >
          ✦
        </span>
        <span
          className="estrella-parpadeo absolute bottom-[20%] right-[18%] text-lg text-amber-200"
          style={{ animationDelay: "0.3s" }}
        >
          ✦
        </span>
      </div>

      {/* Emblema central con anillos mágicos giratorios */}
      <div className="relative z-10 flex h-44 w-44 items-center justify-center">
        <div
          aria-hidden="true"
          className="anillo-rotacion absolute inset-0 rounded-full border-2 border-dashed border-amber-300/50"
        />
        <div
          aria-hidden="true"
          className="anillo-rotacion-inversa absolute inset-3 rounded-full border border-amber-200/35"
        />
        <div className="trineo-vuelo flex h-28 w-28 items-center justify-center rounded-full bg-[#FBF4E4]/10 shadow-[0_0_40px_rgba(251,191,36,0.3)] backdrop-blur-xs">
          <EscudoSanta className="h-22 w-20 drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]" />
        </div>
      </div>

      {/* Mensaje de bienvenida y línea de carga con Santa en trineo + renos */}
      <div className="relative z-10 mt-6 max-w-md">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
          Servicio Postal del Polo Norte
        </p>
        <h2 className="font-display mt-2 text-2xl font-bold text-amber-50 sm:text-3xl">
          Abriendo las puertas del Polo Norte...
        </h2>
        <p className="mt-2 text-sm text-amber-100/85">
          Preparando tu buzón mágico y despertando a los elfos carteros.
        </p>

        {/* Pista de carga: Santa en su trineo con renos avanzando sobre la barra */}
        <div className="mx-auto mt-6 w-72">
          <div className="relative h-8 overflow-visible">
            <div className="trineo-progreso absolute bottom-0 left-0">
              <svg
                aria-hidden="true"
                viewBox="0 0 92 32"
                className="h-8 w-20 drop-shadow-[0_2px_6px_rgba(251,191,36,0.55)]"
                fill="none"
              >
                {/* Trineo y Santa */}
                <path
                  d="M6 27 H32 C35 27 37 25 38 22"
                  stroke="#F59E0B"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M9 17 H20 C22 17 23 20 26 20 H34 L35 24 H11 Z"
                  fill="#9B1B30"
                  stroke="#FCD34D"
                  strokeWidth="1.2"
                />
                <circle cx="23" cy="14" r="3.5" fill="#B91C1C" />
                <circle cx="24" cy="10" r="2.2" fill="#FDE2C8" />
                <path d="M21.5 9 L24 5 L27 8.5 Z" fill="#9B1B30" />
                {/* Riendas */}
                <path
                  d="M33 19 Q45 21 56 17"
                  stroke="#FCD34D"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Reno trasero */}
                <ellipse cx="54" cy="19" rx="6" ry="3.2" fill="#92400E" />
                <path
                  d="M50 22 L48 27 M58 22 L60 27 M58 17 L61 12"
                  stroke="#92400E"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {/* Reno líder (Rodolfo con nariz roja) */}
                <ellipse cx="73" cy="18" rx="6.5" ry="3.4" fill="#A16207" />
                <path
                  d="M68 21 L66 27 M77 21 L80 27 M77 16 L80 11"
                  stroke="#A16207"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M79 11 L78 7 M81 11 L83 7"
                  stroke="#FDE68A"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="83" cy="12.5" r="2" fill="#EF4444" />
              </svg>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div className="barra-entrada h-full w-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400" />
          </div>
        </div>

        <button
          type="button"
          onClick={manejarOmitir}
          className="mt-6 rounded-full border border-amber-200/30 bg-white/10 px-4 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-white/20"
        >
          Entrar ahora →
        </button>
      </div>
    </div>
  );
}
