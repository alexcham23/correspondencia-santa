"use client";

import { CartaItem, formatearFechaCarta } from "@/types/carta";

interface ListaCartasRecientesProps {
  cartas: CartaItem[];
  cargando: boolean;
  error: string | null;
  onVerPostal: (item: CartaItem) => void;
  onMarcarLeida: (id: string) => Promise<void>;
}

/** Lista las cartas recientes obtenidas del servidor permitiendo abrir su postal asociada. */
export function ListaCartasRecientes({
  cartas,
  cargando,
  error,
  onVerPostal,
  onMarcarLeida,
}: ListaCartasRecientesProps) {
  if (cargando) {
    return (
      <p className="py-12 text-center text-sm text-stone-600">
        Revisando el saco de correspondencia reciente...
      </p>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
        {error}
      </div>
    );
  }

  if (cartas.length === 0) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-8 text-center">
        <p className="font-display text-lg font-bold text-stone-900">
          Aún no hay cartas en el buzón
        </p>
        <p className="mt-2 max-w-sm text-sm text-stone-600">
          Sé la primera persona en enviar su carta al Polo Norte.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {cartas.map((item) => (
        <li
          key={item.id}
          className="rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-amber-800/35"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-stone-900">
                {item.nombre}{" "}
                <span className="font-normal text-stone-600">
                  desde {item.ciudad}
                </span>
              </p>
              <p className="text-xs text-stone-500">
                {formatearFechaCarta(item.createdAt ?? item.creadaEn)}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p
                  className={`text-xs font-semibold ${item.leida ? "text-emerald-800" : "text-amber-800"}`}
                  aria-live="polite"
                >
                  {item.leida ? "Leída" : "Sin leer"}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-800/20 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                  🎄 Espíritu navideño: {item.nivel_espiritu_navideno ?? 8}/10
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!item.leida && (
                <button
                  type="button"
                  onClick={() => void onMarcarLeida(item.id)}
                  className="rounded-lg border border-amber-800/25 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  Marcar leída
                </button>
              )}
              <button
                type="button"
                onClick={() => onVerPostal(item)}
                className="rounded-lg border border-[#14532D]/25 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#14532D] transition hover:bg-emerald-100"
              >
                Ver postal
              </button>
            </div>
          </div>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-stone-700">
            &ldquo;{item.carta ?? item.respuesta}&rdquo;
          </p>
        </li>
      ))}
    </ul>
  );
}
