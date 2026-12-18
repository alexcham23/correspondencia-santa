interface ArbolNavidenoFondoProps {
  className?: string;
}

/**
 * Ilustración decorativa de un árbol navideño con muchos regalos para usar
 * como marca de agua sutil en el fondo de la postal antigua.
 */
export function ArbolNavidenoFondo({
  className = "h-64 w-56",
}: ArbolNavidenoFondoProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 240"
      className={className}
      fill="none"
    >
      {/* Estrella en la cima */}
      <path
        d="M110 10 L114.5 20.5 L125.8 21.5 L117.2 29 L119.8 40 L110 34.2 L100.2 40 L102.8 29 L94.2 21.5 L105.5 20.5 Z"
        fill="#B45309"
      />

      {/* Capas del árbol de pino */}
      <path d="M110 32 L66 86 H154 Z" fill="#14532D" />
      <path d="M110 64 L52 128 H168 Z" fill="#166534" />
      <path d="M110 98 L38 174 H182 Z" fill="#14532D" />

      {/* Guirnaldas doradas */}
      <path
        d="M80 74 Q110 88 140 74"
        stroke="#D97706"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M66 114 Q110 132 154 114"
        stroke="#D97706"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M52 156 Q110 178 168 156"
        stroke="#D97706"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Esferas navideñas */}
      <circle cx="96" cy="64" r="4.5" fill="#7F1D1D" />
      <circle cx="125" cy="70" r="4" fill="#F59E0B" />
      <circle cx="82" cy="108" r="5" fill="#F59E0B" />
      <circle cx="114" cy="100" r="4.5" fill="#7F1D1D" />
      <circle cx="138" cy="112" r="5" fill="#7F1D1D" />
      <circle cx="70" cy="148" r="5.5" fill="#7F1D1D" />
      <circle cx="102" cy="144" r="5" fill="#F59E0B" />
      <circle cx="132" cy="146" r="5.5" fill="#7F1D1D" />
      <circle cx="154" cy="158" r="4.5" fill="#F59E0B" />

      {/* Tronco */}
      <rect x="98" y="174" width="24" height="26" rx="2" fill="#78350F" />

      {/* Muchos regalos apilados debajo del árbol */}
      {/* Regalo izquierdo grande rojo */}
      <rect x="24" y="182" width="38" height="34" rx="3" fill="#7F1D1D" />
      <rect x="40" y="182" width="6" height="34" fill="#F59E0B" />
      <rect x="24" y="196" width="38" height="6" fill="#F59E0B" />

      {/* Regalo izquierdo pequeño dorado */}
      <rect x="65" y="194" width="28" height="24" rx="2.5" fill="#B45309" />
      <rect x="76" y="194" width="5" height="24" fill="#FEF3C7" />
      <rect x="65" y="203" width="28" height="5" fill="#FEF3C7" />

      {/* Regalo central verde */}
      <rect x="95" y="192" width="34" height="28" rx="3" fill="#14532D" />
      <rect x="109" y="192" width="6" height="28" fill="#F59E0B" />
      <rect x="95" y="203" width="34" height="5" fill="#F59E0B" />

      {/* Regalo derecho grande rojo */}
      <rect x="133" y="184" width="36" height="34" rx="3" fill="#991B1B" />
      <rect x="148" y="184" width="6" height="34" fill="#FDE68A" />
      <rect x="133" y="198" width="36" height="5.5" fill="#FDE68A" />

      {/* Regalo derecho superior dorado */}
      <rect x="140" y="164" width="22" height="20" rx="2" fill="#D97706" />
      <rect x="149" y="164" width="4" height="20" fill="#7F1D1D" />

      {/* Regalo extremo derecho verde */}
      <rect x="172" y="196" width="24" height="22" rx="2.5" fill="#166534" />
      <rect x="182" y="196" width="4.5" height="22" fill="#FDE68A" />
      <rect x="172" y="205" width="24" height="4.5" fill="#FDE68A" />

      {/* Regalo frontal pequeño */}
      <rect x="46" y="206" width="24" height="18" rx="2" fill="#991B1B" />
      <rect x="56" y="206" width="4" height="18" fill="#FDE68A" />
    </svg>
  );
}
