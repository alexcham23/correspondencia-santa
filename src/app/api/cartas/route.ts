import { NextResponse } from "next/server";
import { obtenerCartasRecientes } from "@/lib/santa";

export const dynamic = "force-dynamic";

/** Devuelve las 20 cartas más recientes desde el repositorio activo proyectando solo campos públicos. */
export async function GET() {
  try {
    const registros = await obtenerCartasRecientes(20);
    const cartas = registros.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      ciudad: item.ciudad,
      respuesta: item.respuesta,
      createdAt: item.creadaEn,
      nivel_espiritu_navideno: item.nivel_espiritu_navideno ?? 8,
      leida: item.leida,
      leidaEn: item.leidaEn,
    }));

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
    console.error("Error al consultar cartas recientes en Firestore:", error);
    return NextResponse.json(
      { cartas: [] },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
