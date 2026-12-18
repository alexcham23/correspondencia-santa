import { randomInt } from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import { RepositorioCartasFirestore } from "@/lib/firestore";

export const MAX_CARTA_LENGTH = 500;
export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
export const MAX_CARTAS_RECIENTES = 50;
export const FIRMA_SANTA = "Santa Claus, Polo Norte";
const MODELO_GEMINI_POR_DEFECTO = "gemini-4-hydrogen";
const UBICACION_VERTEX_POR_DEFECTO = "global";

const SYSTEM_INSTRUCTION_SANTA = [
  "Eres Santa Claus respondiendo cartas desde el Polo Norte.",
  "Responde con un tono cálido, ingenioso y festivo.",
  "Responde siempre en el mismo idioma en que está escrita la carta.",
  "Limita tu respuesta a un máximo de 3 párrafos.",
  "Menciona el nombre y la ciudad del remitente de forma natural.",
  `Cierra la carta exactamente con la firma: "${FIRMA_SANTA}".`,
].join(" ");

export interface CartaEntrada {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaEntrada {
  id: string;
  respuesta: string;
  nivel_espiritu_navideno?: number;
  leida: boolean;
  leidaEn: string | null;
  creadaEn: string;
}

/**
 * Contrato del patrón Strategy para generar la respuesta de Santa Claus.
 * Permite intercambiar plantillas locales por un modelo de IA sin alterar la API.
 */
export interface EstrategiaRespuestaSanta {
  generar(entrada: CartaEntrada): Promise<string>;
}

/**
 * Contrato del patrón Repository para desacoplar la persistencia de cartas.
 */
export interface RepositorioCartas {
  guardar(entrada: CartaEntrada, respuesta: string): Promise<CartaRegistro>;
  listarRecientes(limite: number): Promise<CartaRegistro[]>;
  marcarLeida(id: string): Promise<CartaRegistro | null>;
}

type PlantillaSanta = (datos: CartaEntrada) => string;

const PLANTILLAS_SANTA: readonly PlantillaSanta[] = [
  ({ nombre, ciudad, carta }) =>
    `Querido/a ${nombre},

¡Jo, jo, jo! Acabo de recibir tu carta desde ${ciudad} junto a la chimenea del Polo Norte y me llenó el corazón de alegría leer cada una de tus palabras. Muchas gracias por tomarte el tiempo de escribirme con tanto cariño ("${resumirExtracto(carta)}").

Aquí en el taller los elfos ya están preparando los últimos lazos dorados y revisando el mapa estelar para nuestra parada en ${ciudad}. Rodolfo acaba de encender su nariz roja para iluminar la ruta entre las nubes, y el trineo brilla listo para despegar en Nochebuena.

Sigue compartiendo tu bondad y tu sonrisa con quienes te rodean. ¡Nos vemos muy pronto bajo el cielo invernal!

Con todo mi cariño navideño,
${FIRMA_SANTA}`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre} de ${ciudad},

¡Qué emoción ver llegar tu sobre con matasellos de ${ciudad} en nuestro buzón mágico! Muchas gracias por tu hermosa carta; la leí en voz alta mientras tomaba una taza de chocolate caliente con la Señora Claus.

Los elfos carpinteros y empaquetadores dieron un brinco de entusiasmo al escuchar tu mensaje y ya anotaron tu nombre con letras doradas en la lista especial de esta Navidad. Mientras tanto, Rodolfo practica sus giros en el cielo del Ártico para guiar el trineo sin perderse ni un solo tejado de ${ciudad}.

Nunca dejes de creer en la magia de los pequeños gestos. ¡Felices fiestas para ti y toda tu gente!

Un abrazo enorme desde el Polo Norte,
${FIRMA_SANTA}`,

  ({ nombre, ciudad, carta }) =>
    `¡Hola, ${nombre}!

Gracias de corazón por la carta tan especial que me enviaste desde ${ciudad}. Me encantó leer lo que compartiste conmigo (${resumirExtracto(carta)}); mensajes como el tuyo hacen que el frío del Polo Norte se sienta tan cálido como una fogata encendida.

En este momento, los elfos están afinando los cascabeles del trineo y cargando los sacos con ilusión, buenos deseos y polvo de estrellas. Rodolfo ya revisó las corrientes de viento rumbo a ${ciudad} y me aseguró que llegaremos puntuales cuando todas las luces se apaguen.

Te mando un saludo lleno de magia, esperanza y galletas de jengibre recién horneadas.

Siempre tu amigo,
${FIRMA_SANTA}`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre},

Esta mañana, mientras caía una nevada suave sobre los pinos del Polo Norte, llegó tu carta desde ${ciudad}. Muchas gracias por escribirme con tanta sinceridad y por recordarnos lo bonito que es celebrar juntos estas fechas.

Mis fieles elfos archivaron tu carta en el libro rojo de recuerdos especiales y ya preparan el trineo para la gran travesía nocturna. Rodolfo está muy orgulloso de encabezar el vuelo hacia ${ciudad}, iluminando el camino con su nariz brillante para que no falte alegría en ningún hogar.

Cuida mucho a quienes quieres y guarda un poquito de ilusión para la noche de Navidad.

Con un gran ¡Jo, jo, jo!,
${FIRMA_SANTA}`,

  ({ nombre, ciudad, carta }) =>
    `Querido/a ${nombre} hasta ${ciudad},

¡Muchísimas gracias por tu carta! Recibir noticias tuyas desde ${ciudad} ha sido el mejor regalo del día aquí en mi escritorio del Polo Norte. Guardé con especial cuidado lo que me contaste ("${resumirExtracto(carta)}").

Los elfos están trabajando entre risas y villancicos para tener todo listo antes del gran viaje, y el trineo ya reluce recién pulido en el patio nevado. Rodolfo no deja de entrenar con los demás renos para volar velozmente sobre ${ciudad} esta Navidad.

Que la paz, la música y el calor del hogar iluminen cada uno de tus días.

Con afecto eterno,
${FIRMA_SANTA}`,
];

function resumirExtracto(carta: string): string {
  const limpio = carta.replace(/\s+/g, " ").trim();
  if (limpio.length <= 72) {
    return limpio;
  }
  return `${limpio.slice(0, 69).trimEnd()}...`;
}

/**
 * Estrategia por defecto basada en plantillas festivas locales en español.
 */
export class EstrategiaPlantillasLocales implements EstrategiaRespuestaSanta {
  constructor(
    private readonly plantillas: readonly PlantillaSanta[] = PLANTILLAS_SANTA
  ) {}

  async generar(entrada: CartaEntrada): Promise<string> {
    const indice = randomInt(this.plantillas.length);
    return this.plantillas[indice](entrada);
  }
}

/**
 * Estrategia principal usando Gemini vía Google Cloud Vertex AI (ADC / IAM, sin API keys).
 * Si no hay proyecto configurado o falla la llamada al modelo, delega en la estrategia de respaldo.
 */
export class EstrategiaGeminiVertexAI implements EstrategiaRespuestaSanta {
  constructor(
    private readonly respaldo: EstrategiaRespuestaSanta = new EstrategiaPlantillasLocales()
  ) {}

  async generar(entrada: CartaEntrada): Promise<string> {
    const project =
      process.env.GOOGLE_CLOUD_PROJECT?.trim() ||
      process.env.GCLOUD_PROJECT?.trim();

    if (!project) {
      return this.respaldo.generar(entrada);
    }

    const location =
      process.env.GOOGLE_CLOUD_LOCATION?.trim() || UBICACION_VERTEX_POR_DEFECTO;
    const model =
      process.env.GEMINI_MODEL?.trim() || MODELO_GEMINI_POR_DEFECTO;

    try {
      const ai = new GoogleGenAI({
        enterprise: true,
        project,
        location,
      });

      const prompt = `Remitente: ${entrada.nombre}\nCiudad: ${entrada.ciudad}\nCarta:\n${entrada.carta}`;
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_SANTA,
        },
      });

      const texto = response.text?.trim();
      if (!texto) {
        return this.respaldo.generar(entrada);
      }

      return texto;
    } catch (error) {
      console.warn(
        "Fallo al generar respuesta con Vertex AI; usando plantilla de respaldo.",
        error
      );
      return this.respaldo.generar(entrada);
    }
  }
}

const estrategiaPorDefecto: EstrategiaRespuestaSanta =
  new EstrategiaGeminiVertexAI(new EstrategiaPlantillasLocales());
const repositorioPorDefecto: RepositorioCartas =
  new RepositorioCartasFirestore();

/**
 * Genera la respuesta postal de Santa Claus delegando en la estrategia activa.
 */
export async function generarRespuesta(
  entrada: CartaEntrada,
  estrategia: EstrategiaRespuestaSanta = estrategiaPorDefecto
): Promise<string> {
  return estrategia.generar(entrada);
}

/**
 * Almacena una nueva carta junto con su respuesta mediante el repositorio activo.
 */
export async function guardarCarta(
  entrada: CartaEntrada,
  respuesta: string,
  repositorio: RepositorioCartas = repositorioPorDefecto
): Promise<CartaRegistro> {
  return await repositorio.guardar(entrada, respuesta);
}

/**
 * Devuelve las cartas recientes registradas mediante el repositorio activo.
 */
export async function obtenerCartasRecientes(
  limite: number = MAX_CARTAS_RECIENTES,
  repositorio: RepositorioCartas = repositorioPorDefecto
): Promise<CartaRegistro[]> {
  return await repositorio.listarRecientes(limite);
}

export async function marcarCartaComoLeida(
  id: string,
  repositorio: RepositorioCartas = repositorioPorDefecto
): Promise<CartaRegistro | null> {
  return await repositorio.marcarLeida(id);
}

const PALABRAS_ESPIRITU = [
  "navidad",
  "santa",
  "rodolfo",
  "elfo",
  "reno",
  "trineo",
  "paz",
  "alegria",
  "alegría",
  "familia",
  "amor",
  "galletas",
  "gracias",
  "compartir",
];

/** Calcula de forma determinista el nivel de espíritu navideño (1 a 10) según el contenido de la carta. */
export function calcularNivelEspirituNavideno(carta: string): number {
  const texto = carta.toLowerCase();
  let puntaje = 5;

  for (const palabra of PALABRAS_ESPIRITU) {
    if (texto.includes(palabra)) {
      puntaje += 1;
    }
  }

  if (texto.includes("!")) {
    puntaje += 1;
  }
  if (carta.trim().length >= 80) {
    puntaje += 1;
  }

  return Math.min(10, Math.max(1, puntaje));
}
