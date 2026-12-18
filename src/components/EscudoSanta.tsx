interface EscudoSantaProps {
  className?: string;
}

/**
 * Emblema oficial de Santa Claus y del Servicio Postal del Polo Norte.
 */
export function EscudoSanta({ className = "h-16 w-16" }: EscudoSantaProps) {
  return (
    <svg
      aria-label="Escudo de Santa Claus del Polo Norte"
      role="img"
      viewBox="0 0 96 108"
      className={className}
      fill="none"
    >
      {/* Ramas de acebo laterales */}
      <path
        d="M15 48 C7 40, 8 28, 17 24 C17 34, 21 42, 23 48 Z"
        fill="#14532D"
      />
      <path
        d="M81 48 C89 40, 88 28, 79 24 C79 34, 75 42, 73 48 Z"
        fill="#14532D"
      />
      <circle cx="17" cy="48" r="3" fill="#B91C1C" />
      <circle cx="79" cy="48" r="3" fill="#B91C1C" />

      {/* Silueta principal del escudo con borde dorado */}
      <path
        d="M18 16 H78 V52 C78 73 63 89 48 97 C33 89 18 73 18 52 Z"
        fill="#9B1B30"
        stroke="#D97706"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M24 22 H72 V51 C72 68 60 82 48 89 C36 82 24 68 24 51 Z"
        stroke="#FCD34D"
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />

      {/* Estrella del Polo Norte */}
      <path
        d="M48 25 L50.6 31.2 L57.2 31.8 L52.1 36.2 L53.7 42.7 L48 39.2 L42.3 42.7 L43.9 36.2 L38.8 31.8 L45.4 31.2 Z"
        fill="#FDE68A"
      />

      {/* Cinturón de Santa con hebilla dorada */}
      <rect x="24" y="54" width="48" height="10" fill="#1C1917" />
      <rect
        x="40"
        y="52"
        width="16"
        height="14"
        rx="2.5"
        stroke="#FBBF24"
        strokeWidth="3.2"
        fill="#9B1B30"
      />

      {/* Iniciales / cinta inferior */}
      <path
        d="M20 79 Q48 89 76 79 L72 90 Q48 99 24 90 Z"
        fill="#14532D"
        stroke="#FBBF24"
        strokeWidth="1.8"
      />
      <text
        x="48"
        y="89"
        textAnchor="middle"
        fill="#FEF3C7"
        fontSize="7.8"
        fontWeight="700"
        letterSpacing="1"
      >
        POLO NORTE
      </text>
    </svg>
  );
}
