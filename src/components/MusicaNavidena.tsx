"use client";

interface MusicaNavidenaProps {
  activa: boolean;
  onToggle: () => void;
}

export function MusicaNavidena({ activa, onToggle }: MusicaNavidenaProps) {
  const etiqueta = activa ? "Silenciar sonido" : "Activar sonido";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={etiqueta}
      aria-pressed={activa}
      title={etiqueta}
      className="group fixed top-4 right-4 z-[60] flex h-12 w-12 items-center overflow-hidden rounded-full border border-amber-300/50 bg-emerald-950 px-[13px] text-amber-50 shadow-lg transition-[width,background-color] duration-300 hover:w-48 hover:bg-[#14532D] focus-visible:w-48 focus-visible:bg-[#14532D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 motion-reduce:transition-none"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
        {activa ? (
          <>
            <path d="M16 9a5 5 0 0 1 0 6" />
            <path d="M18.5 6.5a9 9 0 0 1 0 11" />
          </>
        ) : (
          <path d="m17 9 4 6m0-6-4 6" />
        )}
      </svg>
      <span
        aria-hidden="true"
        className="ml-3 max-w-0 overflow-hidden whitespace-nowrap text-left text-sm font-semibold opacity-0 transition-[max-width,opacity] duration-300 group-hover:max-w-32 group-hover:opacity-100 group-focus-visible:max-w-32 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {etiqueta}
      </span>
    </button>
  );
}
