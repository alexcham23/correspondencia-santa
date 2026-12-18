import type { CSSProperties } from "react";

interface ConfigCopo {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationS: number;
  delayS: number;
  driftPx: number;
  opacity: number;
  soloEscritorio?: boolean;
}

const COPOS_NIEVE: readonly ConfigCopo[] = [
  { id: 1, leftPercent: 6, sizePx: 14, durationS: 13, delayS: -2, driftPx: 18, opacity: 0.65 },
  { id: 2, leftPercent: 18, sizePx: 11, durationS: 16, delayS: -9, driftPx: -14, opacity: 0.52 },
  { id: 3, leftPercent: 31, sizePx: 15, durationS: 14, delayS: -5, driftPx: 20, opacity: 0.6 },
  { id: 4, leftPercent: 44, sizePx: 12, durationS: 18, delayS: -13, driftPx: -12, opacity: 0.48 },
  { id: 5, leftPercent: 58, sizePx: 14, durationS: 15, delayS: -7, driftPx: 15, opacity: 0.58 },
  { id: 6, leftPercent: 72, sizePx: 11, durationS: 17, delayS: -3, driftPx: -16, opacity: 0.5 },
  { id: 7, leftPercent: 85, sizePx: 15, durationS: 13.5, delayS: -11, driftPx: 14, opacity: 0.62 },
  { id: 8, leftPercent: 94, sizePx: 12, durationS: 15.5, delayS: -6, driftPx: -14, opacity: 0.52 },
  { id: 9, leftPercent: 12, sizePx: 13, durationS: 14.5, delayS: -8, driftPx: -18, opacity: 0.55, soloEscritorio: true },
  { id: 10, leftPercent: 25, sizePx: 10, durationS: 19, delayS: -15, driftPx: 14, opacity: 0.45, soloEscritorio: true },
  { id: 11, leftPercent: 38, sizePx: 14, durationS: 12.5, delayS: -4, driftPx: -16, opacity: 0.58, soloEscritorio: true },
  { id: 12, leftPercent: 51, sizePx: 11, durationS: 16.5, delayS: -10, driftPx: 18, opacity: 0.5, soloEscritorio: true },
  { id: 13, leftPercent: 65, sizePx: 15, durationS: 14, delayS: -1, driftPx: -14, opacity: 0.6, soloEscritorio: true },
  { id: 14, leftPercent: 78, sizePx: 11, durationS: 18.5, delayS: -14, driftPx: 15, opacity: 0.48, soloEscritorio: true },
  { id: 15, leftPercent: 89, sizePx: 13, durationS: 15, delayS: -12, driftPx: -18, opacity: 0.55, soloEscritorio: true },
  { id: 16, leftPercent: 97, sizePx: 11, durationS: 17.5, delayS: -7, driftPx: 12, opacity: 0.5, soloEscritorio: true },
];

type EstiloCopo = CSSProperties & { "--nieve-deriva": string };

/**
 * Capa decorativa ligera de nieve en caída usando únicamente animaciones CSS GPU-composited.
 * Usa copos con contraste blanco-hielo suave, pointer-events-none y menos copos en móvil.
 */
export function NieveFondo() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
    >
      {COPOS_NIEVE.map((copo) => {
        const estilo: EstiloCopo = {
          left: `${copo.leftPercent}%`,
          fontSize: `${copo.sizePx}px`,
          lineHeight: 1,
          opacity: copo.opacity,
          animationDuration: `${copo.durationS}s`,
          animationDelay: `${copo.delayS}s`,
          "--nieve-deriva": `${copo.driftPx}px`,
        };

        return (
          <span
            key={copo.id}
            style={estilo}
            className={`nieve-fondo-copo absolute -top-6 text-sky-100 drop-shadow-[0_1px_2px_rgba(30,58,138,0.28)] ${
              copo.soloEscritorio ? "hidden sm:block" : ""
            }`}
          >
            ❄
          </span>
        );
      })}
    </div>
  );
}
