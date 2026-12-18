import { NextResponse } from "next/server";
import { marcarCartaComoLeida } from "@/lib/santa";

export const dynamic = "force-dynamic";

/** Valida que el ID de documento de Firestore no esté vacío, no exceda 128 caracteres ni contenga '/'. */
function esIdDocumentoValido(id: string): boolean {
  const limpio = id.trim();
  return limpio.length > 0 && limpio.length <= 128 && !limpio.includes("/");
}

interface ContextoRuta {
  params: Promise<{ id: string }>;
}

/** Marca una carta como leída de forma idempotente en Firestore. */
export async function PATCH(_request: Request, contexto: ContextoRuta) {
  const { id } = await contexto.params;
  if (!esIdDocumentoValido(id)) {
    return NextResponse.json(
      { error: "El identificador de carta no es válido." },
      { status: 400 }
    );
  }

  try {
    const carta = await marcarCartaComoLeida(id);
    if (!carta) {
      return NextResponse.json(
        { error: "No se encontró la carta solicitada." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { carta },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("No se pudo actualizar el estado de lectura.", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la carta en este momento." },
      { status: 503 }
    );
  }
}
