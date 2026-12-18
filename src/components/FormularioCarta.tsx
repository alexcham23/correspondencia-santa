"use client";

import { FormEvent } from "react";
import { ArbolNavidenoFondo } from "@/components/ArbolNavidenoFondo";
import { CoronaAdviento } from "@/components/CoronaAdviento";
import {
  MAX_CARTA_CARACTERES,
  MAX_CIUDAD_CARACTERES,
  MAX_NOMBRE_CARACTERES,
} from "@/types/carta";

interface SugerenciaRapida {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: readonly SugerenciaRapida[] = [
  {
    etiqueta: "Paz y alegría",
    texto:
      "Este año deseo mucha salud, paz y momentos alegres para toda mi familia y amigos.",
  },
  {
    etiqueta: "Me porté muy bien",
    texto:
      "Me esforcé mucho por ser amable, ayudar en casa y aprender cosas nuevas cada día.",
  },
  {
    etiqueta: "Un libro de aventuras",
    texto:
      "Si queda espacio en el trineo, me encantaría recibir un libro lleno de historias y aventuras.",
  },
  {
    etiqueta: "Galletas para Rodolfo",
    texto:
      "Dejaré galletas de canela junto al árbol y zanahorias frescas para Rodolfo y los renos.",
  },
];

interface FormularioCartaProps {
  nombre: string;
  ciudad: string;
  carta: string;
  enviando: boolean;
  errorFormulario: string | null;
  onNombreChange: (valor: string) => void;
  onCiudadChange: (valor: string) => void;
  onCartaChange: (valor: string) => void;
  onAplicarSugerencia: (texto: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Formulario controlado para redactar la carta con contador de 500 caracteres y sugerencias rápidas. */
export function FormularioCarta({
  nombre,
  ciudad,
  carta,
  enviando,
  errorFormulario,
  onNombreChange,
  onCiudadChange,
  onCartaChange,
  onAplicarSugerencia,
  onSubmit,
}: FormularioCartaProps) {
  const caracteresUsados = carta.length;
  const caracteresRestantes = MAX_CARTA_CARACTERES - caracteresUsados;

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-gradient-to-b from-[#132E25]/85 via-[#0F242D]/85 to-[#2D1216]/85 p-6 text-amber-50 shadow-xl backdrop-blur-md sm:p-8 lg:col-span-5"
    >
      {/* Fondo navideño sutil detrás del formulario */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-4 z-0 opacity-[0.11]"
      >
        <ArbolNavidenoFondo className="h-64 w-56" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-5 z-0 flex items-center gap-1.5 text-amber-700/35"
      >
        <span className="text-sm">✦</span>
        <span className="text-xs">❄</span>
        <span className="text-base">✦</span>
      </div>

      <div className="relative z-10 mb-6 flex items-center justify-between border-b border-amber-200/20 pb-4">
        <div className="flex items-start gap-3">
          <CoronaAdviento className="mt-0.5 h-8 w-8 shrink-0" />
          <div>
            <h2
              id="titulo-formulario"
              className="font-display text-2xl font-bold text-amber-50"
            >
              Escribe tu carta
            </h2>
            <p className="mt-1 text-sm text-stone-200">
              Cuéntale a Santa desde dónde escribes y qué deseas esta Navidad.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="relative z-10 space-y-5">
        <div>
          <label
            htmlFor="nombre"
            className="mb-1.5 block text-sm font-semibold text-amber-100"
          >
            Tu nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            maxLength={MAX_NOMBRE_CARACTERES}
            required
            value={nombre}
            onChange={(e) => onNombreChange(e.target.value)}
            placeholder="Ej. Sofía Ramírez"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#9B1B30] focus:outline-none focus:ring-2 focus:ring-[#9B1B30]/20"
          />
        </div>

        <div>
          <label
            htmlFor="ciudad"
            className="mb-1.5 block text-sm font-semibold text-amber-100"
          >
            Tu ciudad
          </label>
          <input
            id="ciudad"
            name="ciudad"
            type="text"
            maxLength={MAX_CIUDAD_CARACTERES}
            required
            value={ciudad}
            onChange={(e) => onCiudadChange(e.target.value)}
            placeholder="Ej. Guadalajara, Madrid o Bogotá"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-[#9B1B30] focus:outline-none focus:ring-2 focus:ring-[#9B1B30]/20"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <label
              htmlFor="carta"
              className="block text-sm font-semibold text-amber-100"
            >
              Tu carta para Santa
            </label>
            <span
              className={`text-xs font-medium ${
                caracteresRestantes <= 40 ? "text-amber-300" : "text-stone-300"
              }`}
            >
              {caracteresUsados} / {MAX_CARTA_CARACTERES} caracteres
            </span>
          </div>

          <textarea
            id="carta"
            name="carta"
            rows={5}
            maxLength={MAX_CARTA_CARACTERES}
            required
            value={carta}
            onChange={(e) => onCartaChange(e.target.value)}
            placeholder="Querido Santa, este año quiero contarte..."
            className="w-full resize-y rounded-xl border border-stone-300 bg-white px-4 py-3 text-base leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-[#9B1B30] focus:outline-none focus:ring-2 focus:ring-[#9B1B30]/20"
          />

          <div className="mt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-200/90">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                <button
                  key={sugerencia.etiqueta}
                  type="button"
                  onClick={() => onAplicarSugerencia(sugerencia.texto)}
                  className="rounded-full border border-emerald-400/30 bg-emerald-950/75 px-3 py-1.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-300/60 hover:bg-emerald-900/85 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                >
                  + {sugerencia.etiqueta}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorFormulario && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          >
            {errorFormulario}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7F1D1D] px-5 py-3.5 text-base font-semibold text-amber-50 shadow-sm transition hover:bg-[#661414] focus:outline-none focus:ring-4 focus:ring-[#B45309]/35 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <span aria-hidden="true">✉</span>
          {enviando
            ? "Enviando al Polo Norte..."
            : "Enviar carta al Polo Norte"}
        </button>
      </form>
    </section>
  );
}
