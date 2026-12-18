interface CoronaAdvientoProps {
  className?: string;
}

/**
 * Ícono decorativo de corona de adviento navideña con cuatro velas encendidas.
 */
export function CoronaAdviento({
  className = "h-5 w-5",
}: CoronaAdvientoProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={className}
      fill="none"
    >
      {/* Aro verde pino de la corona */}
      <circle
        cx="16"
        cy="18"
        r="9.5"
        stroke="#166534"
        strokeWidth="4.2"
      />
      <circle
        cx="16"
        cy="18"
        r="9.5"
        stroke="#22C55E"
        strokeOpacity="0.25"
        strokeWidth="1.4"
        strokeDasharray="2 3"
      />

      {/* Cuatro velas de adviento */}
      <rect x="9.2" y="8" width="2.4" height="6" rx="0.8" fill="#FEF3C7" />
      <rect x="13" y="6.5" width="2.4" height="6.5" rx="0.8" fill="#FEF3C7" />
      <rect x="16.8" y="6.5" width="2.4" height="6.5" rx="0.8" fill="#FEF3C7" />
      <rect x="20.6" y="8" width="2.4" height="6" rx="0.8" fill="#FEF3C7" />

      {/* Llamas doradas */}
      <circle cx="10.4" cy="6.6" r="1.2" fill="#FBBF24" />
      <circle cx="14.2" cy="5.1" r="1.2" fill="#FBBF24" />
      <circle cx="18" cy="5.1" r="1.2" fill="#FBBF24" />
      <circle cx="21.8" cy="6.6" r="1.2" fill="#FBBF24" />

      {/* Bayas rojo oscuro y lazo inferior */}
      <circle cx="8" cy="18" r="1.4" fill="#991B1B" />
      <circle cx="24" cy="18" r="1.4" fill="#991B1B" />
      <circle cx="16" cy="27.2" r="1.8" fill="#B45309" />
    </svg>
  );
}

