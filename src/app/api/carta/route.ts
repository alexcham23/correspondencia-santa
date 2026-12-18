import { NextRequest, NextResponse } from "next/server";
import {
  type CartaEntrada,
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  generarRespuesta,
  guardarCarta,
  obtenerCartasRecientes,
} from "@/lib/santa";

export const dynamic = "force-dynamic";

type ResultadoValidacion =
  | { ok: true; datos: CartaEntrada }
  | { ok: false; error: string };

/** Normaliza campos de entrada evitando errores cuando el JSON trae tipos distintos a string. */
function limpiarCampo(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

/** Valida que nombre, ciudad y carta no estén vacíos ni superen los límites permitidos. */
function validarEntradaCarta(cuerpo: unknown): ResultadoValidacion {
  if (!cuerpo || typeof cuerpo !== "object") {
    return {
      ok: false,
      error: "Los datos enviados no tienen el formato esperado.",
    };
  }

  const registro = cuerpo as Record<string, unknown>;
  const nombre = limpiarCampo(registro.nombre);
  const ciudad = limpiarCampo(registro.ciudad);
  const carta = limpiarCampo(registro.carta);

  if (!nombre || !ciudad || !carta) {
    return {
      ok: false,
      error:
        "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla al Polo Norte.",
    };
  }

  if (nombre.length > MAX_NOMBRE_LENGTH) {
    return {
      ok: false,
      error: `El nombre no puede superar los ${MAX_NOMBRE_LENGTH} caracteres.`,
    };
  }

  if (ciudad.length > MAX_CIUDAD_LENGTH) {
    return {
      ok: false,
      error: `La ciudad no puede superar los ${MAX_CIUDAD_LENGTH} caracteres.`,
    };
  }

  if (carta.length > MAX_CARTA_LENGTH) {
    return {
      ok: false,
      error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
    };
  }

  return { ok: true, datos: { nombre, ciudad, carta } };
}

/** Devuelve las cartas recientes almacenadas en Firestore. */
export async function GET() {
  try {
    const cartas = await obtenerCartasRecientes();
    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("No se pudieron consultar las cartas recientes.", error);
    return NextResponse.json(
      { error: "El buzón no está disponible en este momento." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

/** Valida la carta, genera la respuesta con Santa/Gemini y la persiste en Firestore (503 si falla). */
export async function POST(request: NextRequest) {
  let cuerpo: unknown;

  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  const validacion = validarEntradaCarta(cuerpo);
  if (!validacion.ok) {
    return NextResponse.json({ error: validacion.error }, { status: 400 });
  }

  const respuesta = await generarRespuesta(validacion.datos);

  try {
    const registro = await guardarCarta(validacion.datos, respuesta);

    return NextResponse.json(
      {
        carta: {
          ...registro,
          createdAt: registro.creadaEn,
        },
        respuesta,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
    return NextResponse.json(
      { error: "No se pudo guardar la carta en el buzón. Inténtalo nuevamente." },
      { status: 503 }
    );
  }
}
