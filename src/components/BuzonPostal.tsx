"use client";

import { ListaCartasRecientes } from "@/components/ListaCartasRecientes";
import { LoadingSantaReno } from "@/components/LoadingSantaReno";
import { PostalSanta } from "@/components/PostalSanta";
import { SantaBuzonAnimado } from "@/components/SantaBuzonAnimado";
import { CartaItem, TabActiva } from "@/types/carta";

interface BuzonPostalProps {
  tabActiva: TabActiva;
  enviando: boolean;
  postalActual: CartaItem | null;
  cartasRecientes: CartaItem[];
  cargandoRecientes: boolean;
  errorRecientes: string | null;
  onCambiarTab: (tab: TabActiva) => void;
  onVerPostal: (item: CartaItem) => void;
  onMarcarLeida: (id: string) => Promise<void>;
}

/** Panel derecho del buzón con pestañas para ver la postal actual o las cartas recientes. */
export function BuzonPostal({
  tabActiva,
  enviando,
  postalActual,
  cartasRecientes,
  cargandoRecientes,
  errorRecientes,
  onCambiarTab,
  onVerPostal,
  onMarcarLeida,
}: BuzonPostalProps) {
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="rounded-3xl border border-amber-300/25 bg-[#0F2532]/80 p-5 text-amber-50 shadow-xl backdrop-blur-md sm:p-8 lg:col-span-7"
    >
      <div className="mb-6 flex flex-col gap-4 border-b border-amber-200/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <SantaBuzonAnimado className="hidden h-14 w-16 shrink-0 sm:block" />
          <div>
            <h2
              id="titulo-buzon"
              className="font-display text-2xl font-bold text-amber-50"
            >
              Buzón postal navideño
            </h2>
            <p className="mt-1 text-sm text-stone-200">
              Lee tu respuesta oficial o revisa la correspondencia reciente.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón"
          className="inline-flex rounded-xl border border-white/15 bg-black/30 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tabActiva === "postal"}
            onClick={() => onCambiarTab("postal")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tabActiva === "postal"
              ? "bg-[#14532D] text-amber-50 shadow-sm"
              : "text-stone-200 hover:text-white"
              }`}
          >
            Postal de Santa
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tabActiva === "recientes"}
            onClick={() => onCambiarTab("recientes")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${tabActiva === "recientes"
              ? "bg-[#14532D] text-amber-50 shadow-sm"
              : "text-stone-200 hover:text-white"
              }`}
          >
            Cartas recientes ({cartasRecientes.length})
          </button>
        </div>
      </div>

      {tabActiva === "postal" ? (
        enviando ? (
          <LoadingSantaReno />
        ) : (
          <PostalSanta postal={postalActual} onMarcarLeida={onMarcarLeida} />
        )
      ) : (
        <div className="space-y-4">
          <ListaCartasRecientes
            cartas={cartasRecientes}
            cargando={cargandoRecientes}
            error={errorRecientes}
            onVerPostal={onVerPostal}
            onMarcarLeida={onMarcarLeida}
          />
        </div>
      )}
    </section>
  );
}
