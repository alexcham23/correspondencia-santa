interface SantaBuzonAnimadoProps {
  className?: string;
}

/**
 * Ilustración SVG animada de Santa Claus tomando una carta del buzón navideño.
 */
export function SantaBuzonAnimado({
  className = "h-24 w-28",
}: SantaBuzonAnimadoProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 96"
      className={className}
      fill="none"
    >
      {/* Nieve en el suelo */}
      <ellipse cx="60" cy="88" rx="48" ry="6" fill="#E7E5E4" />

      {/* Poste y buzón navideño */}
      <rect x="28" y="54" width="6" height="32" rx="2" fill="#78350F" />
      <path
        d="M16 38 C16 28, 24 24, 34 24 H44 C50 24, 54 28, 54 36 V54 H16 Z"
        fill="#7F1D1D"
        stroke="#B45309"
        strokeWidth="2"
      />
      {/* Ranura del buzón */}
      <rect x="24" y="34" width="22" height="5" rx="2" fill="#450A0A" />
      {/* Banderín dorado */}
      <path d="M54 32 V20 L60 23 L54 26" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />

      {/* Carta animada saliendo del buzón hacia la mano de Santa */}
      <g className="santa-toma-carta">
        <rect
          x="44"
          y="33"
          width="22"
          height="15"
          rx="2"
          transform="rotate(-10 44 33)"
          fill="#FFFBEB"
          stroke="#B45309"
          strokeWidth="1.5"
        />
        <path
          d="M45 35 L55 41 L64 33"
          stroke="#9B1B30"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Santa Claus junto al buzón */}
      {/* Cuerpo */}
      <path
        d="M72 48 C72 40, 96 40, 96 48 V78 H72 Z"
        fill="#9B1B30"
      />
      <rect x="72" y="62" width="24" height="5" fill="#1C1917" />
      <rect x="81" y="61" width="6" height="7" rx="1" fill="#FBBF24" />
      {/* Brazo extendido tomando la carta */}
      <path
        d="M75 50 L62 44"
        stroke="#9B1B30"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="61" cy="44" r="3.5" fill="#FFFFFF" />
      {/* Cabeza y barba */}
      <circle cx="84" cy="34" r="9.5" fill="#FDE2C8" />
      <path d="M75 35 Q84 48 93 35 Z" fill="#FFFFFF" />
      {/* Gorro */}
      <path d="M74 30 Q83 14 96 26 L93 31 Z" fill="#7F1D1D" />
      <rect x="73" y="29" width="21" height="4.5" rx="2.2" fill="#FFFFFF" />
      <circle cx="96" cy="26" r="3" fill="#FFFFFF" />
      {/* Botas */}
      <rect x="74" y="78" width="8" height="8" rx="2" fill="#1C1917" />
      <rect x="86" y="78" width="8" height="8" rx="2" fill="#1C1917" />
    </svg>
  );
}
