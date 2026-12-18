export const MAX_CARTA_CARACTERES = 500;
export const MAX_NOMBRE_CARACTERES = 80;
export const MAX_CIUDAD_CARACTERES = 80;
export const DURACION_MINIMA_CARGA_MS = 900;
export const FIRMA_POSTAL_SANTA = "Santa Claus, Polo Norte";

export interface CartaItem {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  nivel_espiritu_navideno?: number;
  createdAt?: string;
  creadaEn?: string;
  leida?: boolean;
  leidaEn?: string | null;
}

export type TabActiva = "postal" | "recientes";

export interface RespuestaPostalFormateada {
  cuerpo: string;
  firma: string;
}

/** Formatea una fecha ISO en español legible; devuelve texto seguro si falta o es inválida. */
export function formatearFechaCarta(iso?: string): string {
  if (!iso) {
    return "Recién llegada";
  }
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return "Recién llegada";
  }
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(fecha);
}

/**
 * Separa el cuerpo del mensaje de la firma final para renderizarla con énfasis caligráfico.
 */
export function separarFirmaPostal(
  respuesta: string
): RespuestaPostalFormateada {
  const texto = respuesta.trim();
  const sufijosFirma = [FIRMA_POSTAL_SANTA, "Santa Claus"];

  for (const sufijo of sufijosFirma) {
    if (texto.endsWith(sufijo)) {
      const cuerpo = texto.slice(0, -sufijo.length).trimEnd();
      return {
        cuerpo,
        firma: FIRMA_POSTAL_SANTA,
      };
    }
  }

  return {
    cuerpo: texto,
    firma: FIRMA_POSTAL_SANTA,
  };
}
