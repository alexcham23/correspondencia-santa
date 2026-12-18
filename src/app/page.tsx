"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { BuzonPostal } from "@/components/BuzonPostal";
import { CoronaAdviento } from "@/components/CoronaAdviento";
import { EscudoSanta } from "@/components/EscudoSanta";
import { FormularioCarta } from "@/components/FormularioCarta";
import { LoadingEntrada } from "@/components/LoadingEntrada";
import { MusicaNavidena } from "@/components/MusicaNavidena";
import { NieveFondo } from "@/components/NieveFondo";
import {
  CartaItem,
  DURACION_MINIMA_CARGA_MS,
  MAX_CARTA_CARACTERES,
  TabActiva,
} from "@/types/carta";

/** Orquesta el formulario de cartas, el buzón postal, la nieve de fondo y la carga inicial. */
export default function HomePage() {
  const audioNavidenoRef = useRef<HTMLAudioElement>(null);
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [musicaActiva, setMusicaActiva] = useState(true);

  const [mostrandoEntrada, setMostrandoEntrada] = useState(true);
  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaItem | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaItem[]>([]);

  const iniciarMusica = useCallback(() => {
    const audio = audioNavidenoRef.current;
    if (!audio) {
      return;
    }

    audio.muted = false;
    audio.volume = 1;

    void audio
      .play()
      .then(() => setMusicaActiva(true))
      .catch(() => {
        setMusicaActiva(false);
      });
  }, []);

  const alternarMusica = useCallback(() => {
    const audio = audioNavidenoRef.current;
    if (!audio) {
      return;
    }

    if (!audio.paused && !audio.ended) {
      audio.pause();
      return;
    }
    iniciarMusica();
  }, [iniciarMusica]);

  useEffect(() => {
    iniciarMusica();

    const desbloquearAudio = () => iniciarMusica();
    window.addEventListener("pointerdown", desbloquearAudio, { once: true });
    window.addEventListener("touchstart", desbloquearAudio, { once: true, passive: true });
    window.addEventListener("keydown", desbloquearAudio, { once: true });

    return () => {
      window.removeEventListener("pointerdown", desbloquearAudio);
      window.removeEventListener("touchstart", desbloquearAudio);
      window.removeEventListener("keydown", desbloquearAudio);
    };
  }, [iniciarMusica]);

  const finalizarEntrada = useCallback(() => {
    setMostrandoEntrada(false);
  }, []);

  const cargarCartasRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    setErrorRecientes(null);

    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("No se pudieron cargar las cartas recientes.");
      }
      const data = (await res.json()) as { cartas?: CartaItem[] };
      setCartasRecientes(Array.isArray(data.cartas) ? data.cartas : []);
    } catch {
      setErrorRecientes(
        "No pudimos consultar el buzón en este momento. Intenta de nuevo."
      );
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarCartasRecientes();
  }, [cargarCartasRecientes]);

  function limpiarErrorSiExiste() {
    if (errorFormulario) {
      setErrorFormulario(null);
    }
  }

  function aplicarSugerencia(textoSugerido: string) {
    limpiarErrorSiExiste();
    setCarta((actual) => {
      const base = actual.trim();
      if (!base) {
        return textoSugerido.slice(0, MAX_CARTA_CARACTERES);
      }
      if (base.includes(textoSugerido)) {
        return actual;
      }
      return `${base} ${textoSugerido}`.slice(0, MAX_CARTA_CARACTERES);
    });
  }

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorFormulario(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorFormulario(
        "Completa tu nombre, tu ciudad y tu carta para que los elfos puedan entregarla."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_CARACTERES) {
      setErrorFormulario(
        `Tu carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const [res] = await Promise.all([
        fetch("/api/carta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
          }),
        }),
        new Promise((resolve) =>
          setTimeout(resolve, DURACION_MINIMA_CARGA_MS)
        ),
      ]);

      const data = (await res.json()) as {
        carta?: CartaItem;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setErrorFormulario(
          data.error ?? "No se pudo enviar tu carta. Inténtalo nuevamente."
        );
        return;
      }

      const nuevaCarta = data.carta;
      setPostalActual(nuevaCarta);
      setCartasRecientes((previas) => [
        nuevaCarta,
        ...previas.filter((item) => item.id !== nuevaCarta.id),
      ]);
      setCarta("");
    } catch {
      setErrorFormulario(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta otra vez."
      );
    } finally {
      setEnviando(false);
    }
  }

  async function marcarCartaLeida(id: string) {
    setErrorRecientes(null);
    try {
      const res = await fetch(`/api/carta/${id}`, { method: "PATCH" });
      const data = (await res.json()) as {
        carta?: CartaItem;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        throw new Error(data.error ?? "No se pudo marcar la carta como leída.");
      }

      const cartaActualizada = data.carta;
      setCartasRecientes((actuales) =>
        actuales.map((item) =>
          item.id === cartaActualizada.id ? cartaActualizada : item
        )
      );
      setPostalActual((actual) =>
        actual?.id === cartaActualizada.id ? cartaActualizada : actual
      );
    } catch {
      setErrorRecientes(
        "No pudimos actualizar el estado de lectura. Intenta de nuevo."
      );
    }
  }

  return (
    <div className="relative min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      {mostrandoEntrada && (
        <LoadingEntrada
          onFinalizar={finalizarEntrada}
          onIniciarMusica={iniciarMusica}
        />
      )}
      <audio
        ref={audioNavidenoRef}
        src="/audio/musica-navidenya.wav"
        loop
        autoPlay
        preload="auto"
        className="hidden"
        playsInline
        onPlay={() => setMusicaActiva(true)}
        onPause={() => setMusicaActiva(false)}
        onError={() => setMusicaActiva(false)}
        onLoadedMetadata={() => iniciarMusica()}
        onLoadedData={() => iniciarMusica()}
        onCanPlay={() => {
          if (audioNavidenoRef.current?.paused) {
            iniciarMusica();
          }
        }}
      />
      <div className={mostrandoEntrada ? "invisible" : "visible"}>
        <MusicaNavidena activa={musicaActiva} onToggle={alternarMusica} />
        <NieveFondo />
        <div className="relative z-10 mx-auto max-w-6xl">
          <header className="mb-8 rounded-3xl border border-amber-300/25 bg-[#0F2532]/80 p-6 text-amber-50 shadow-xl backdrop-blur-md sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <EscudoSanta className="hidden h-20 w-18 shrink-0 drop-shadow-xs sm:block" />
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-[#7F1D1D]/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-100">
                    <CoronaAdviento className="h-4 w-4 shrink-0" />
                    <span>Servicio Postal del Polo Norte</span>
                  </p>
                  <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-amber-50 sm:text-4xl">
                    La Correspondencia de Santa
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
                    Redacta tu carta con tus deseos navideños y envíala directo al
                    taller de Santa Claus. Recibirás una postal festiva en
                    segundos.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-emerald-900/20 bg-emerald-950 px-4 py-3 text-amber-50 sm:self-center">
                <EscudoSanta className="h-10 w-9 shrink-0 sm:hidden" />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 36"
                  className="hidden h-9 w-9 shrink-0 text-amber-300 sm:block"
                  fill="none"
                >
                  <rect
                    x="4"
                    y="8"
                    width="28"
                    height="20"
                    rx="3"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M6 10L18 19.5L30 10"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="text-xs leading-snug">
                  <p className="font-semibold text-amber-200">Buzón abierto</p>
                  <p className="text-emerald-100/90">
                    {cartasRecientes.length}{" "}
                    {cartasRecientes.length === 1
                      ? "carta recibida"
                      : "cartas recibidas"}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <FormularioCarta
              nombre={nombre}
              ciudad={ciudad}
              carta={carta}
              enviando={enviando}
              errorFormulario={errorFormulario}
              onNombreChange={(valor) => {
                setNombre(valor);
                limpiarErrorSiExiste();
              }}
              onCiudadChange={(valor) => {
                setCiudad(valor);
                limpiarErrorSiExiste();
              }}
              onCartaChange={(valor) => {
                setCarta(valor);
                limpiarErrorSiExiste();
              }}
              onAplicarSugerencia={aplicarSugerencia}
              onSubmit={manejarEnvio}
            />

            <BuzonPostal
              tabActiva={tabActiva}
              enviando={enviando}
              postalActual={postalActual}
              cartasRecientes={cartasRecientes}
              cargandoRecientes={cargandoRecientes}
              errorRecientes={errorRecientes}
              onCambiarTab={setTabActiva}
              onMarcarLeida={marcarCartaLeida}
              onVerPostal={(item) => {
                setPostalActual(item);
                setTabActiva("postal");
              }}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
