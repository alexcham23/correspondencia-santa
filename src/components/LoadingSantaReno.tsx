"use client";

/** Escena animada mostrada mientras se envía la carta y Santa prepara la respuesta. */
export function LoadingSantaReno() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-amber-700/25 bg-gradient-to-b from-[#13293D] via-[#1B3A4B] to-[#14532D] p-6 text-center text-amber-50 shadow-inner sm:p-8"
    >
      {/* Estrellas parpadeantes y copos de nieve */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="estrella-parpadeo absolute top-6 left-[14%] text-xs text-amber-200">
          ✦
        </span>
        <span
          className="estrella-parpadeo absolute top-10 right-[18%] text-sm text-amber-100"
          style={{ animationDelay: "0.4s" }}
        >
          ✦
        </span>
        <span
          className="estrella-parpadeo absolute top-16 left-[42%] text-[10px] text-amber-300"
          style={{ animationDelay: "0.8s" }}
        >
          ✦
        </span>
        <span className="copo-caida absolute top-0 left-[22%] text-xs text-white/70">
          ❄
        </span>
        <span
          className="copo-caida absolute top-0 left-[68%] text-sm text-white/60"
          style={{ animationDelay: "1.1s" }}
        >
          ❄
        </span>
        <span
          className="copo-caida absolute top-0 right-[12%] text-xs text-white/75"
          style={{ animationDelay: "0.6s" }}
        >
          ❄
        </span>
      </div>

      {/* Escena SVG: Santa Claus en trineo + Rodolfo el reno */}
      <div className="trineo-vuelo relative z-10 w-full max-w-[360px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 150"
          className="h-auto w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
          fill="none"
        >
          {/* Luna ártica */}
          <circle cx="305" cy="34" r="20" fill="#FEF3C7" fillOpacity="0.92" />
          <circle cx="312" cy="30" r="17" fill="#183546" />

          {/* Estela mágica detrás del trineo */}
          <path
            d="M12 96 C40 88, 60 104, 86 92"
            stroke="#FCD34D"
            strokeWidth="2.5"
            strokeDasharray="4 6"
            strokeLinecap="round"
            opacity="0.8"
          />
          <circle cx="24" cy="84" r="2.2" fill="#FDE68A" />
          <circle cx="48" cy="104" r="1.8" fill="#FCD34D" />
          <circle cx="68" cy="86" r="2.5" fill="#FEF08A" />

          {/* Patines del trineo */}
          <path
            d="M62 110 H156 C168 110 175 103 176 94"
            stroke="#F59E0B"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M84 99 L80 110 M136 99 L140 110"
            stroke="#D97706"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Saco de cartas y regalos */}
          <ellipse cx="94" cy="74" rx="18" ry="20" fill="#166534" />
          <path
            d="M84 62 Q94 56 104 62"
            stroke="#FCD34D"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="84"
            y="54"
            width="14"
            height="10"
            rx="2"
            transform="rotate(-12 84 54)"
            fill="#FFFBEB"
          />

          {/* Santa Claus */}
          <circle cx="127" cy="68" r="14" fill="#9B1B30" />
          {/* Barba y rostro */}
          <circle cx="129" cy="53" r="8" fill="#FDE2C8" />
          <path
            d="M121 55 Q129 67 137 55 Z"
            fill="#FFFFFF"
          />
          {/* Gorro de Santa */}
          <path
            d="M120 49 Q128 34 139 45 L136 50 Z"
            fill="#B91C1C"
          />
          <rect x="119" y="47" width="19" height="4.5" rx="2.2" fill="#FFFFFF" />
          <circle cx="140" cy="45" r="3" fill="#FFFFFF" />

          {/* Cuerpo rojo del trineo */}
          <path
            d="M74 72 H108 C115 72 118 82 126 82 H152 C160 82 164 74 166 68 L170 72 C168 88 158 100 144 100 H84 C74 100 70 90 74 72 Z"
            fill="#9B1B30"
            stroke="#F59E0B"
            strokeWidth="2.5"
          />

          {/* Riendas doradas hacia Rodolfo */}
          <path
            d="M148 76 Q192 86 238 66"
            stroke="#FCD34D"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Reno Rodolfo */}
          <g className="reno-galope">
            {/* Patas traseras y delanteras */}
            <path
              d="M226 84 L214 103 M234 86 L228 106 M262 84 L274 103 M268 82 L284 96"
              stroke="#78350F"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Cola */}
            <path
              d="M218 74 L210 69"
              stroke="#92400E"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Cuerpo del reno */}
            <ellipse cx="246" cy="76" rx="26" ry="13" fill="#92400E" />
            {/* Collar rojo con cascabel */}
            <path
              d="M262 63 L272 78"
              stroke="#B91C1C"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="271" cy="79" r="3" fill="#FCD34D" />
            {/* Cuello y cabeza */}
            <path
              d="M262 72 L272 52 L286 52 Q292 55 289 62 L274 68 Z"
              fill="#A16207"
            />
            {/* Astas */}
            <path
              d="M273 50 L269 34 M271 42 L264 38 M278 50 L282 35 M280 42 L287 38"
              stroke="#FDE68A"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Ojo */}
            <circle cx="280" cy="55" r="1.7" fill="#1C1917" />
            {/* Nariz roja brillante de Rodolfo */}
            <circle
              cx="291"
              cy="57"
              r="7"
              fill="#EF4444"
              fillOpacity="0.35"
              className="nariz-brillo"
            />
            <circle cx="291" cy="57" r="3.6" fill="#EF4444" />
          </g>

          {/* Colinas nevadas inferiores */}
          <path
            d="M0 132 Q80 116 175 130 T360 124 L360 150 L0 150 Z"
            fill="#F8FAFC"
            fillOpacity="0.16"
          />
        </svg>
      </div>

      {/* Texto principal y barra de progreso */}
      <div className="relative z-10 mt-2 max-w-md">
        <p className="font-display text-xl font-bold text-amber-100 sm:text-2xl">
          Los elfos están entregando tu carta...
        </p>
        <p className="mt-2 text-sm leading-relaxed text-amber-50/85">
          Santa despega en su trineo mientras Rodolfo ilumina el cielo del Polo
          Norte para traerte tu postal.
        </p>

        <div className="mx-auto mt-5 h-2 w-56 overflow-hidden rounded-full bg-white/15">
          <div className="progreso-santa h-full w-1/2 rounded-full bg-gradient-to-r from-amber-300 via-red-400 to-amber-300" />
        </div>
      </div>
    </div>
  );
}
