import { ArbolNavidenoFondo } from "@/components/ArbolNavidenoFondo";
import { EscudoSanta } from "@/components/EscudoSanta";
import { SantaBuzonAnimado } from "@/components/SantaBuzonAnimado";
import {
  CartaItem,
  formatearFechaCarta,
  separarFirmaPostal,
} from "@/types/carta";

interface PostalSantaProps {
  postal: CartaItem | null;
  onMarcarLeida: (id: string) => Promise<void>;
}

/** Renderiza la respuesta de Santa como postal física con tipografía manuscrita y sello oficial. */
export function PostalSanta({ postal, onMarcarLeida }: PostalSantaProps) {
  if (!postal) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center">
        <SantaBuzonAnimado className="mb-3 h-24 w-28 drop-shadow-xs" />
        <h3 className="font-display text-xl font-bold text-stone-900">
          Tu postal aparecerá aquí
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
          Completa el formulario de la izquierda y presiona{" "}
          <span className="font-semibold text-stone-800">
            &ldquo;Enviar carta al Polo Norte&rdquo;
          </span>{" "}
          para recibir la respuesta personalizada de Santa Claus.
        </p>
      </div>
    );
  }

  const { cuerpo, firma } = separarFirmaPostal(postal.respuesta);

  return (
    <article className="borde-postal rounded-2xl p-2.5 shadow-lg">
      <div className="papel-postal relative overflow-hidden rounded-xl border border-amber-900/20 p-5 sm:p-7">
        {/* Marca de agua de árbol navideño con regalos detrás del texto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-16 z-0 opacity-[0.13] sm:right-6 sm:bottom-14"
        >
          <ArbolNavidenoFondo className="h-60 w-52 sm:h-72 sm:w-64" />
        </div>

        {/* Encabezado estilo postal física: datos del destinatario a la izquierda y matasellos + estampilla a la derecha */}
        <div className="relative z-10 grid grid-cols-1 gap-4 border-b-2 border-dashed border-amber-900/20 pb-5 sm:grid-cols-12 sm:items-start">
          <div className="sm:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-sm border border-[#9B1B30]/35 bg-[#9B1B30]/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9B1B30]">
              <span aria-hidden="true">✈</span> Correo Aéreo • Polo Norte
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-baseline gap-2 border-b border-amber-900/20 pb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Para:
                </span>
                <span className="font-handwriting text-xl font-semibold text-stone-900 sm:text-2xl">
                  {postal.nombre}
                </span>
              </div>
              <div className="flex items-baseline gap-2 border-b border-amber-900/20 pb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Destino:
                </span>
                <span className="font-handwriting text-lg font-semibold text-stone-800 sm:text-xl">
                  {postal.ciudad}
                </span>
              </div>
              <p className="pt-0.5 text-[11px] font-medium tracking-wide text-stone-500">
                Sellada el{" "}
                {formatearFechaCarta(postal.createdAt ?? postal.creadaEn)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 sm:col-span-5">
            {/* Matasellos circular de tinta */}
            <div
              aria-hidden="true"
              className="flex h-18 w-18 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#9B1B30]/55 bg-[#FDF6E9]/70 p-1 text-center text-[9px] font-bold uppercase leading-tight tracking-wider text-[#9B1B30]"
            >
              <span>Polo Norte</span>
              <span className="my-0.5 h-px w-9 bg-[#9B1B30]/40" />
              <span>Taller</span>
              <span>Oficial</span>
            </div>

            {/* Estampilla postal perforada con el Escudo de Santa */}
            <div className="rounded-md border-2 border-dashed border-amber-900/40 bg-[#FFFCF7] p-1.5 shadow-xs">
              <div className="flex flex-col items-center rounded-xs border border-amber-900/20 bg-amber-50/50 px-2 py-1">
                <EscudoSanta className="h-14 w-12 shrink-0" />
                <span className="mt-0.5 text-[8px] font-bold uppercase tracking-widest text-stone-700">
                  25 DIC
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Cuerpo del mensaje con tipografía manuscrita */}
        <div className="relative z-10 mt-5 whitespace-pre-line font-handwriting text-[1.35rem] leading-[1.55] text-[#291E18] sm:text-[1.5rem]">
          {cuerpo}
        </div>

        {/* Firma manuscrita oficial */}
        <div className="relative z-10 mt-4 flex flex-col items-end border-b border-amber-900/15 pb-5">
          <p className="font-handwriting text-2xl font-bold tracking-wide text-[#8E182B] sm:text-3xl">
            {firma}
          </p>
          <span
            aria-hidden="true"
            className="mt-0.5 h-0.5 w-44 rounded-full bg-gradient-to-r from-transparent via-[#9B1B30]/50 to-[#B45309]/70"
          />
        </div>

        {/* Recordatorio de la carta enviada */}
        {postal.carta && (
          <div className="relative z-10 mt-4 rounded-xl border border-amber-900/15 bg-white/75 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Tu carta enviada
            </p>
            <p className="font-handwriting mt-1 text-sm italic text-stone-700">
              &ldquo;{postal.carta}&rdquo;
            </p>
          </div>
        )}

        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white/85 p-4">
          <p
            className={`text-sm font-semibold ${postal.leida ? "text-emerald-800" : "text-amber-900"}`}
            aria-live="polite"
          >
            {postal.leida ? "Esta carta ya fue leída" : "Esta carta aún no ha sido leída"}
          </p>
          <button
            type="button"
            onClick={() => void onMarcarLeida(postal.id)}
            disabled={postal.leida}
            className="rounded-lg border border-[#14532D]/25 bg-emerald-50 px-4 py-2 text-sm font-semibold text-[#14532D] transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-100 disabled:text-stone-500 disabled:hover:bg-stone-100"
          >
            {postal.leida ? "Ya está leída" : "Marcar como leída"}
          </button>
        </div>
      </div>
    </article>
  );
}
