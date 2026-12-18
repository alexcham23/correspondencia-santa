import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";
import type {
  CartaEntrada,
  CartaRegistro,
  RepositorioCartas,
} from "@/lib/santa";

const COLECCION_CARTAS = "cartas";
const LIMITE_CARTAS_POR_DEFECTO = 50;

function calcularNivelEspiritu(carta: string): number {
  const texto = carta.toLowerCase();
  const palabras = [
    "navidad", "santa", "rodolfo", "elfo", "reno", "trineo",
    "paz", "alegria", "alegría", "familia", "amor", "galletas",
    "gracias", "compartir",
  ];
  let puntaje = 5;
  for (const palabra of palabras) {
    if (texto.includes(palabra)) puntaje += 1;
  }
  if (texto.includes("!")) puntaje += 1;
  if (carta.trim().length >= 80) puntaje += 1;
  return Math.min(10, Math.max(1, puntaje));
}

export interface CartaFirestoreEntrada {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  nivel_espiritu_navideno: number;
}

export interface CartaRecientePublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
  nivel_espiritu_navideno: number;
  leida: boolean;
  leidaEn: string | null;
}

let firestoreInstancia: Firestore | null = null;

function obtenerFirestore(): Firestore {
  if (!firestoreInstancia) {
    firestoreInstancia = new Firestore();
  }
  return firestoreInstancia;
}

function formatearCreatedAt(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim()) {
    return valor;
  }
  return new Date().toISOString();
}

/** Guarda una carta en la colección `cartas` de Firestore usando `FieldValue.serverTimestamp()`. */
export async function guardarCartaFirestore(
  entrada: CartaFirestoreEntrada
): Promise<string> {
  const db = obtenerFirestore();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre: entrada.nombre,
    ciudad: entrada.ciudad,
    carta: entrada.carta,
    respuesta: entrada.respuesta,
    nivel_espiritu_navideno: entrada.nivel_espiritu_navideno,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

/** Obtiene las cartas más recientes ordenadas por `createdAt` descendente con sus campos públicos. */
export async function obtenerCartasRecientesFirestore(
  limite: number = 20
): Promise<CartaRecientePublica[]> {
  const db = obtenerFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select(
      "nombre",
      "ciudad",
      "respuesta",
      "createdAt",
      "nivel_espiritu_navideno",
      "leida",
      "leidaEn"
    )
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const nivel =
      typeof data.nivel_espiritu_navideno === "number" &&
      data.nivel_espiritu_navideno >= 1 &&
      data.nivel_espiritu_navideno <= 10
        ? Math.round(data.nivel_espiritu_navideno)
        : 8;

    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: formatearCreatedAt(data.createdAt),
      nivel_espiritu_navideno: nivel,
      leida: data.leida === true,
      leidaEn: typeof data.leidaEn === "string" ? data.leidaEn : null,
    };
  });
}

/**
 * Repositorio unificado de cartas en Firestore (ADC, sin API keys).
 */
export class RepositorioCartasFirestore implements RepositorioCartas {
  async guardar(
    entrada: CartaEntrada,
    respuesta: string
  ): Promise<CartaRegistro> {
    const nivel = calcularNivelEspiritu(entrada.carta);
    const id = await guardarCartaFirestore({
      ...entrada,
      respuesta,
      nivel_espiritu_navideno: nivel,
    });
    return {
      id,
      nombre: entrada.nombre,
      ciudad: entrada.ciudad,
      carta: entrada.carta,
      respuesta,
      nivel_espiritu_navideno: nivel,
      leida: false,
      leidaEn: null,
      creadaEn: new Date().toISOString(),
    };
  }

  async listarRecientes(
    limite: number = LIMITE_CARTAS_POR_DEFECTO
  ): Promise<CartaRegistro[]> {
    const cartas = await obtenerCartasRecientesFirestore(limite);
    return cartas.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      ciudad: item.ciudad,
      carta: "",
      respuesta: item.respuesta,
      nivel_espiritu_navideno: item.nivel_espiritu_navideno,
      leida: item.leida,
      leidaEn: item.leidaEn,
      creadaEn: item.createdAt,
    }));
  }

  async marcarLeida(id: string): Promise<CartaRegistro | null> {
    const db = obtenerFirestore();
    const docRef = db.collection(COLECCION_CARTAS).doc(id);
    const snapshot = await docRef.get();
    if (!snapshot.exists) {
      return null;
    }

    const data = snapshot.data() ?? {};
    const leidaEn =
      typeof data.leidaEn === "string" && data.leidaEn
        ? data.leidaEn
        : new Date().toISOString();

    await docRef.update({ leida: true, leidaEn });

    return {
      id: snapshot.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      carta: typeof data.carta === "string" ? data.carta : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      leida: true,
      leidaEn,
      creadaEn: formatearCreatedAt(data.createdAt),
    };
  }
}
