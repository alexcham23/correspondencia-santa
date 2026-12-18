# SPEC — La Correspondencia de Santa

## Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir su carta a Santa Claus desde el navegador, enviarla al servidor y recibir una respuesta personalizada en formato de postal festiva, además de consultar las cartas enviadas recientemente.

Esta versión entrega una experiencia completa de extremo a extremo (frontend, API REST y empaquetado para producción en Google Cloud Run). Las respuestas se generan con Gemini mediante Google Cloud Vertex AI y ADC, sin API keys; si la llamada al modelo no está configurada o falla, se usan plantillas locales. Las cartas se persisten en **Google Cloud Firestore** mediante `@google-cloud/firestore` y ADC.

---

## Stack técnico

- **Framework**: Next.js `^15.3.0` (App Router, `output: "standalone"`).
- **Lenguaje**: TypeScript `^5` (modo estricto) y React `^19.0.0`.
- **Estilos y tipografía**: Tailwind CSS `^4` (`@tailwindcss/postcss`), animaciones CSS personalizadas en `src/app/globals.css` y fuentes de Google (`Fraunces`, `Plus Jakarta Sans` y `Caveat` manuscrita) mediante `next/font/google`.
- **Runtime / Servidor**: Node.js 22 (con módulo nativo `node:crypto` para `randomInt`).
- **Audio interactivo**: pista original WAV generada localmente y reproducida con el elemento de audio nativo del navegador; no añade dependencias ni carga servicios externos.
- **Base de datos**: Google Cloud Firestore mediante `@google-cloud/firestore` (solo en servidor, autenticado con ADC, sin API keys ni archivos JSON de credenciales). Guarda cada carta en la colección `cartas` con `nombre`, `ciudad`, `carta`, `respuesta` y `createdAt` (`FieldValue.serverTimestamp()`). Si falla el guardado en Firestore, el error se registra en logs y `POST /api/carta` responde `503`.
- **IA / Vertex AI**: SDK oficial `@google/genai` configurado para Gemini en Google Cloud Vertex AI sin API keys (autenticación vía ADC / cuenta de servicio IAM de Cloud Run). Variables de entorno: `GOOGLE_CLOUD_PROJECT` (o `GCLOUD_PROJECT`), `GOOGLE_CLOUD_LOCATION` (por defecto `global`, compatible con `gemini-4-hydrogen`) y `GEMINI_MODEL` (por defecto `gemini-4-hydrogen`).
- **Calidad de código**: ESLint `^9` con `eslint-config-next`.
- **Contenedorización y despliegue**: Docker multi-etapa (`node:22-alpine`) configurado para Google Cloud Run (`0.0.0.0:8080`, usuario no-root `nextjs`).

---

## Funcionalidades

### 0. Pantalla de carga inicial ("fuera de serie") (`src/components/LoadingEntrada.tsx`)
- Antes de mostrar la página principal de **La Correspondencia de Santa**, se despliega una **pantalla de bienvenida animada** a pantalla completa (`z-50`) con estética nocturna ártica:
  - **Fondo navideño integrado**: combina `public/images/fondo-navideno.jpg` bajo un velo nocturno ártico (`#0C1B2A` → `#133827` → `#450A0A`), **aurora boreal animada** (`aurora-ondas`), estrellas parpadeantes y copos de nieve cayendo.
  - **Emblema central giratorio**: el **Escudo de Santa Claus** (`<EscudoSanta />`) rodeado por anillos dorados en rotación inversa (`anillo-rotacion`) y destellos estelares.
  - **Línea de carga con Santa en su trineo y renos**: barra de progreso dorada sobre la cual avanza **Santa Claus en su trineo tirado por renos** (`trineo-progreso`) dejando una estela luminosa, junto al botón accesible `"Entrar ahora"` y transición suave de salida (`~1.6 s`, respetando `prefers-reduced-motion: reduce`).

### 1. Formulario de carta (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (`grid-cols-1 lg:grid-cols-12`) con estética navideña cálida y alto contraste, incorporando una **corona de adviento** (`<CoronaAdviento />`) en el encabezado y en el formulario (omitida en los botones de las pestañas para no encoger el texto).
- **Fondo festivo en el formulario**: el panel izquierdo incluye un degradado cálido de pergamino navideño, detalles decorativos de estrellas/acebo y una marca de agua sutil del árbol navideño (`<ArbolNavidenoFondo />`) detrás de los campos, manteniendo los inputs blancos con alto contraste para una lectura clara.
- Tres campos controlados:
  - **Tu nombre** (`nombre`, hasta 80 caracteres).
  - **Tu ciudad** (`ciudad`, hasta 80 caracteres).
  - **Tu carta para Santa** (`carta`, hasta 500 caracteres, con contador en tiempo real `X / 500 caracteres`).
- **Chips de sugerencias rápidas**: botones clicables (`"Paz y alegría"`, `"Me porté muy bien"`, `"Un libro de aventuras"`, `"Galletas para Rodolfo"`) que rellenan o complementan el texto de la carta respetando el límite de 500 caracteres.
- Validación en cliente y servidor: exige que los tres campos no estén vacíos y muestra alertas accesibles si hay errores.
- Al enviar (`"Enviar carta al Polo Norte"`), muestra la escena animada `<LoadingSantaReno />` con el mensaje `"Los elfos están entregando tu carta..."`, la ilustración animada de Santa Claus en su trineo y su reno Rodolfo, y una duración mínima visible de `900 ms` para que la animación pueda apreciarse.

### 2. Postal de Santa (`src/components/PostalSanta.tsx`, `src/lib/santa.ts`, `src/app/api/carta/route.ts`)
- Al completarse `POST /api/carta`, se activa la pestaña **"Postal de Santa"** en el buzón postal derecho. El buzón incorpora un **ícono animado de Santa Claus tomando la carta del buzón** (`<SantaBuzonAnimado />`), manteniendo limpias las etiquetas de las pestañas (**"Postal de Santa"** y **"Cartas recientes"**) sin coronas para evitar que el texto se vea encogido.
- **Diseño de postal real**: la respuesta se presenta como una postal física con borde aéreo navideño, textura de cartulina cálida, **ilustración de fondo sutil de un árbol navideño con muchos regalos** (`<ArbolNavidenoFondo />` en baja opacidad detrás del texto para mantener la legibilidad), matasellos circular del Polo Norte, estampilla perforada con el **Escudo de Santa Claus** (`<EscudoSanta />`), líneas de destinatario (`Para: <nombre>`, `Destino: <ciudad>`, fecha), **tipografía manuscrita (`Caveat`) para el mensaje, el nombre, la ciudad, la firma `"Santa Claus, Polo Norte"` y el recuadro con la carta original enviada**.
- La respuesta se genera en el servidor mediante `generarRespuesta({ nombre, ciudad, carta })`, que llama al modelo configurado de Gemini con una instrucción de sistema para responder cálido, ingenioso y festivo, en el idioma de la carta y en un máximo de 3 párrafos. Si el proyecto no está configurado o la llamada falla o no devuelve texto, usa una de 5 plantillas cálidas en español como respaldo.

### 3. Cartas recientes (`src/app/page.tsx`, `src/app/api/cartas/route.ts`)
- Al cargar la página, el cliente consulta `GET /api/cartas` (`export const dynamic = "force-dynamic"`, `Cache-Control: no-store`) que devuelve las 20 cartas más recientes ordenadas por `createdAt` descendente, exponiendo `id`, `nombre`, `ciudad`, `respuesta`, `createdAt`, `nivel_espiritu_navideno` (entero del `1` al `10`), `leida` y `leidaEn`.
- Cada carta enviada se agrega inmediatamente al listado en orden cronológico inverso (más reciente primero), mostrando remitente, ciudad, fecha, la insignia **`Espíritu navideño: X/10`** y un botón **"Ver postal"** que abre su postal correspondiente en la pestaña **"Postal de Santa"**.
- Cada registro conserva su estado de lectura (`leida`): las cartas nuevas empiezan como no leídas y la interfaz permite marcarlas como leídas.

### 4. Persistencia en Google Cloud Firestore (`src/lib/firestore.ts`)
- **Motor y autenticación**: Google Cloud Firestore mediante `@google-cloud/firestore` (solo en servidor), autenticado con **ADC / cuenta de servicio IAM de Cloud Run** (sin API keys ni archivos `.json` de credenciales).
- **Colección `cartas`**: cada documento almacena `nombre`, `ciudad`, `carta`, `respuesta`, `nivel_espiritu_navideno` (entero del `1` al `10` calculado en el servidor) y `createdAt` (`FieldValue.serverTimestamp()` asignado por el servidor). Todas las rutas de API acceden a Firestore exclusivamente a través de las fachadas de `src/lib/santa.ts` (`guardarCarta`, `obtenerCartasRecientes`, `marcarCartaComoLeida`).
- **Consultas y resiliencia**: `GET /api/cartas` (`export const dynamic = "force-dynamic"`) consulta las 20 cartas más recientes ordenadas por `createdAt` descendente, proyectando `id`, `nombre`, `ciudad`, `respuesta`, `createdAt`, `nivel_espiritu_navideno`, `leida` y `leidaEn` (para conservar el estado de lectura al refrescar). `PATCH /api/carta/[id]` valida IDs de documento de Firestore (no vacíos, hasta 128 caracteres, sin `/`) y marca la carta como leída. En `POST /api/carta`, si falla el guardado en Firestore, el error se registra en logs (`console.error`) y se responde `503` sin confirmar éxito.

### 5. Estética navideña, escudo, fondo ilustrado y nieve sutil (`src/app/globals.css`, `src/components/EscudoSanta.tsx`, `src/components/NieveFondo.tsx`, `public/images/fondo-navideno.jpg`)
- **Paleta y fondo nocturno navideño**: paleta centrada en **rojo oscuro** (`#7F1D1D`), **verde pino** (`#14532D`) y acentos **dorados** (`#D97706`), sobre un fondo nocturno ártico (`#0C1B2A` → `#133827` → `#450A0A` sobre `public/images/fondo-navideno.jpg`, en sintonía con la pantalla de carga inicial). Los contenedores principales (encabezado, formulario y buzón) usan paneles translúcidos oscuros con desenfoque (`backdrop-blur-md`) para integrarse con el fondo, manteniendo los inputs y la postal en tonos claros de alto contraste.
- **Animación sutil de nieve cayendo en el fondo** (`<NieveFondo />`): capa decorativa fija (`z-20`, `pointer-events-none`, `aria-hidden="true"`) con copos `❄` en tono blanco-hielo y sombra sutil azulada (`drop-shadow`) para que sean claramente visibles sobre el fondo claro `#FDF8F2` sin afectar la legibilidad ni bloquear clics/toques; implementada únicamente con `@keyframes` CSS sobre `transform: translate3d` (acelerada por GPU, sin bucles JS), con densidad reducida en celular (8 copos en móvil, 16 en escritorio) y oculta automáticamente cuando el usuario prefiere movimiento reducido (`prefers-reduced-motion: reduce`).
- Emblema oficial de Santa Claus (`<EscudoSanta />`) presente en el encabezado y como sello en las postales generadas.

### 6. Música navideña (`src/components/MusicaNavidena.tsx`)
- Control accesible con icono de bocina fijo en la esquina superior derecha. Se expande al pasar el mouse o recibir foco de teclado para mostrar **"Silenciar sonido"** cuando está activo; al estar apagado muestra **"Activar sonido"**.
- La pista original `public/audio/musica-navidenya.wav` presenta dos vueltas del estribillo tradicional de **"Jingle Bells"** en notas y fraseo reconocibles, con una capa discreta de cascabeles, acordes y bajo. Dura aproximadamente 33 segundos y se repite en bucle. La composición tradicional es de dominio público; esta versión sintetizada se genera localmente con `scripts/generar-musica-navidenya.mjs` y no utiliza grabaciones de terceros.
- El sonido inicia como activo en cada ingreso. La reproducción se intenta desde el montaje de la página y desde el montaje de la pantalla de entrada, con `autoPlay`, `playsInline`, volumen 1 y mute desactivado. El archivo se reintenta reproducir al cargar metadatos/datos y ante el primer gesto táctil, de puntero o teclado. El icono refleja los eventos reales `play`, `playing`, `pause` y `error`; permite silenciar o reactivar manualmente sin persistir el estado entre visitas. Si el navegador bloquea autoplay, el primer gesto desbloquea la pista mientras el usuario permanece en la página. La pista se detiene al silenciar y no se reproduce fuera de la página.
---

## Estructura de archivos

```text
correspondencia-santa/
├── .dockerignore                  # Exclusiones para Docker (node_modules, .next, .git, .env*)
├── .env.example                   # Variables opcionales de Gemini (Vertex AI)
├── .gcloudignore                  # Exclusiones para despliegues con gcloud
├── .gitignore                     # Exclusiones estándar de Next.js y archivos .env*
├── Dockerfile                     # Build multi-etapa (deps -> builder -> runner) en puerto 8080
├── README.md                      # Documentación pública del proyecto, conforme a spec_readme.md
├── SPEC.md                        # Especificación técnica de la aplicación
├── scripts/
│   └── generar-musica-navidenya.mjs # Genera el arreglo de campanas del estribillo de Jingle Bells
├── spec_readme.md                 # Estándar obligatorio de estructura y contenido del README
├── eslint.config.mjs              # Configuración flat de ESLint (ignora .next, out, build, next-env.d.ts)
├── next.config.ts                 # Configuración de Next.js con output: "standalone"
├── package.json                   # Dependencias y scripts (dev, build, start, lint)
├── package-lock.json              # Lockfile de npm
├── postcss.config.mjs             # Plugin de PostCSS para Tailwind CSS v4
├── public/
│   ├── audio/
│   │   └── musica-navidenya.wav   # Estribillo de Jingle Bells con cascabeles y acompañamiento
│   └── images/
│       └── fondo-navideno.jpg     # Ilustración de fondo navideño (Santa, elfos y Rodolfo)
├── tsconfig.json                  # Configuración de TypeScript y alias @/* -> ./src/*
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       ├── [id]/route.ts        # PATCH /api/carta/[id] para marcar como leída
    │   │       └── route.ts             # Endpoints GET y POST /api/carta con validación de entrada
    │   ├── globals.css                  # Variables de tema, borde postal y @keyframes de animación
    │   ├── icon.svg                     # Ícono SVG de la aplicación
    │   ├── layout.tsx                   # Layout raíz en español con fuentes Google y metadatos
    │   └── page.tsx                     # Orquestador principal de dos paneles (formulario + buzón)
    ├── components/
    │   ├── ArbolNavidenoFondo.tsx       # Marca de agua SVG de árbol navideño con regalos para la postal
    │   ├── BuzonPostal.tsx              # Panel derecho con pestañas ("Postal de Santa" y "Cartas recientes")
    │   ├── EscudoSanta.tsx              # Emblema/escudo oficial de Santa Claus en SVG
    │   ├── FormularioCarta.tsx          # Panel izquierdo con formulario, contador y chips de sugerencias
    │   ├── ListaCartasRecientes.tsx     # Listado de cartas recientes con acceso a su postal
    │   ├── LoadingEntrada.tsx           # Pantalla inicial animada con aurora boreal y escudo giratorio
    │   ├── LoadingSantaReno.tsx         # Escena SVG animada de carga con Santa, trineo y Rodolfo
    │   ├── MusicaNavidena.tsx           # Icono de bocina con control expandible de reproducción
    │   ├── NieveFondo.tsx               # Capa sutil de nieve CSS acelerada por GPU detrás del contenido
    │   ├── PostalSanta.tsx              # Tarjeta en formato postal navideño con sello y carta original
    │   └── SantaBuzonAnimado.tsx        # Ilustración SVG animada de Santa tomando la carta del buzón
    ├── lib/
    │   ├── firestore.ts                 # Cliente y repositorio de Google Cloud Firestore (ADC, serverTimestamp)
    │   └── santa.ts                     # Estrategias de respuesta y contratos de dominio
    └── types/
        └── carta.ts                     # Tipos compartidos de UI, constantes y formateo de fecha
```

---

## Cómo correr en local

### Requisitos previos
- Node.js 22+ y npm 10+ (probado con Node.js `v22.23.2` y npm `10.9.8`).
- Autenticación con Google Cloud ADC (`gcloud auth application-default login`) para Vertex AI y Firestore.
- Para respuestas generadas por Gemini: habilitar Vertex AI API en el proyecto, configurar ADC y definir `GOOGLE_CLOUD_PROJECT` (o `GCLOUD_PROJECT`). No se usan API keys. Sin un proyecto configurado, la aplicación usa las plantillas locales.

### Desarrollo
```bash
npm install
npm run dev
```
Abre `http://localhost:3000` en el navegador.

Para habilitar Gemini localmente, autentícate con ADC y exporta la configuración (ajusta el ID del proyecto):

```bash
gcloud auth application-default login
export GOOGLE_CLOUD_PROJECT="tu-id-de-proyecto"
export GOOGLE_CLOUD_LOCATION="global"
export GEMINI_MODEL="gemini-4-hydrogen"
```

### Verificación de calidad y compilación de producción
```bash
npx tsc --noEmit
npm run lint
npm run build
```

### Probar el servidor standalone en local (igual que en Cloud Run)
```bash
cp -r .next/static .next/standalone/.next/static
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```
Luego abre `http://localhost:8080`.

---

## Cómo desplegar en Google Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, `Dockerfile` multi-etapa escuchando en `0.0.0.0:8080`, `.dockerignore` y `.gcloudignore`.

### Despliegue directo desde el código fuente
Con Google Cloud CLI (`gcloud`) autenticado y un proyecto seleccionado, habilita Vertex AI API y Firestore API (`firestore.googleapis.com`). Concede a la cuenta de servicio de Cloud Run los roles `Vertex AI User` (`roles/aiplatform.user`) y `Cloud Datastore User` (`roles/datastore.user`).

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars="GOOGLE_CLOUD_PROJECT=tu-id-de-proyecto,GOOGLE_CLOUD_LOCATION=global,GEMINI_MODEL=gemini-4-hydrogen"
```

### Construcción y ejecución local con Docker (opcional)
```bash
docker build -t correspondencia-santa .
docker run --rm -p 8080:8080 correspondencia-santa
```

---

## Estándar de documentación README

El estándar completo y obligatorio para crear o actualizar `README.md` está en [`spec_readme.md`](spec_readme.md). Seguir su formato, requisitos, orden de secciones, reglas de enlaces, contribución y licencia; no duplicar aquí esas instrucciones ni sustituirlas por convenciones propias. El README debe describir el estado real de la aplicación y mantenerse sincronizado con `package.json`, `.env.example`, `src/lib/santa.ts`, `src/app/api/carta/route.ts` y la configuración de Cloud Run. La SPEC dirige la implementación, pero el README no debe exigir al lector consultar documentos internos.

---

## Decisiones tomadas

1. **Gemini en Vertex AI sin API keys + respaldo local**: `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` utiliza `EstrategiaGeminiVertexAI` con `@google/genai` (`enterprise: true`, autenticación por ADC / IAM, modelo `gemini-4-hydrogen` por defecto, `systemInstruction` cálido, ingenioso y festivo en el idioma de la carta y máximo 3 párrafos). Si falta `GOOGLE_CLOUD_PROJECT` o falla la llamada al modelo, recurre automáticamente a `EstrategiaPlantillasLocales`.
2. **Persistencia en Google Cloud Firestore**: `RepositorioCartasFirestore` (`src/lib/firestore.ts`) usa `@google-cloud/firestore` con ADC y `FieldValue.serverTimestamp()` para `createdAt`. En `POST /api/carta`, si Firestore falla, el error se registra en logs y se responde `503`; `PATCH /api/carta/[id]` acepta IDs de documento de Firestore.
3. **Validación estricta en API y frontend**: Tanto la UI como `POST /api/carta` recortan espacios (`trim()`), exigen los 3 campos no vacíos y limitan `carta` a 500 caracteres (y `nombre`/`ciudad` a 80 caracteres).
4. **Duración mínima de la animación de carga (`900 ms`)**: `src/app/page.tsx` combina la petición `fetch` con un temporizador mínimo de `900 ms` para que la escena de Santa y Rodolfo sea visible al enviar, incluso cuando el servidor responde rápidamente.
5. **Activos locales para fondo y escudo**: El fondo navideño (`public/images/fondo-navideno.jpg`) y el escudo (`src/components/EscudoSanta.tsx`) se sirven directamente desde el proyecto y se copian en la etapa `runner` del `Dockerfile`, evitando enlaces externos frágiles en producción.

---

## Pendientes

- **Moderación y pruebas automatizadas**: Incorporar filtrado de contenido si las cartas recientes siguen siendo públicas, añadir pruebas unitarias/E2E y completar el escaneo estático con Snyk una vez autenticada la sesión (`snyk_auth`).

---

## Estándares de ingeniería: Clean Code, Principios SOLID y Patrones de diseño

Toda la codificación actual y las extensiones futuras del proyecto deben implementarse siguiendo prácticas de **Clean Code**, los principios **SOLID** y **patrones de diseño** claros:

### Clean Code
- **Nombres significativos y orientados al dominio**: identificadores claros y consistentes (`generarRespuesta`, `guardarCarta`, `obtenerCartasRecientes`, `limpiarCampo`, `resumirExtracto`, `LoadingSantaReno`).
- **Funciones pequeñas y retornos tempranos (*early returns*)**: validación directa en bordes de entrada (`src/app/api/carta/route.ts` y `src/app/page.tsx`) evitando condicionales profundamente anidados.
- **Cero valores mágicos y cero duplicación**: límites y parámetros centralizados en constantes explícitas (`MAX_CARTA_LENGTH`, `MAX_NOMBRE_LENGTH`, `MAX_CIUDAD_LENGTH`, `MAX_CARTAS_RECIENTES`, `DURACION_MINIMA_CARGA_MS`).
- **Tipado estricto**: TypeScript en modo `strict: true`, contratos explícitos (`CartaEntrada`, `CartaRegistro`) y manejo explícito de errores sin `any`.

### Principios SOLID
- **S — Responsabilidad Única (SRP)**: separación neta entre UI (`src/app/page.tsx`, `src/components/LoadingSantaReno.tsx`), capa HTTP/validación (`src/app/api/carta/route.ts`) y lógica de dominio/almacenamiento (`src/lib/santa.ts`).
- **O — Abierto/Cerrado (OCP)**: las estrategias de Gemini y de plantillas locales permiten ampliar proveedores o variantes sin reescribir los endpoints HTTP.
- **L — Sustitución de Liskov (LSP)**: cualquier implementación alternativa de generación de respuestas (plantillas locales o LLM) o de persistencia debe cumplir exactamente el mismo contrato de entrada/salida (`CartaEntrada` → `Promise<string>`, `CartaRegistro`).
- **I — Segregación de Interfaces (ISP)**: tipos pequeños y específicos según necesidad (`CartaEntrada` para generar la respuesta; `CartaRegistro` para los datos persistidos, incluyendo remitente, ciudad, contenido, respuesta, fechas y estado de lectura).
- **D — Inversión de Dependencias (DIP)**: los controladores dependen de las operaciones de dominio (`generarRespuesta`, `guardarCarta`, `obtenerCartasRecientes`, `marcarCartaComoLeida`) y no de detalles de plantillas, SDKs de IA o consultas SQL.

### Patrones de diseño
- **Strategy (Estrategia)**: `generarRespuesta` delega en Gemini / Vertex AI y permite usar `EstrategiaPlantillasLocales` como respaldo, sin cambiar el contrato de la API.
- **Repository (Repositorio)**: `RepositorioCartasFirestore` abstrae la persistencia en Google Cloud Firestore, permitiendo sustituir o inyectar otra implementación sin acoplar la API al motor.
- **Singleton de conexión**: la instancia de `Firestore` se reutiliza dentro del proceso para evitar recrear clientes en cada petición.
- **Template Method / Factory de respuestas**: el tipo `PlantillaSanta` parametriza la construcción uniforme de postales navideñas variando tono y detalles personalizados.

---

## Guía de comentarios y mapa de funciones (Clean Code)

Siguiendo **Clean Code**, los comentarios en el código deben explicar **el propósito de contrato (JSDoc)** y **el porqué** de decisiones no obvias, evitando describir línea por línea lo que el código ya expresa con nombres claros.

### Reglas de documentación en código
- **Cobertura en todo el proyecto**: aplica a lógica de dominio (`src/lib/*`), rutas API (`src/app/api/*`), tipos (`src/types/*`), layouts/páginas (`src/app/*`) y todos los componentes de interfaz (`src/components/*`).
- **JSDoc conciso en funciones exportadas e interfaces**: describe qué hace la función o componente, sus parámetros clave o su contrato de respaldo/error.
- **Sin comentarios redundantes**: no comentar asignaciones triviales (`// incrementa contador`); reservar comentarios en línea para reglas de negocio, límites o manejo de fallos (p. ej. fallback a plantillas si falla Vertex AI).
- **Funciones auto-explicativas**: si una función requiere muchos comentarios internos para entenderse, debe dividirse en helpers más pequeños.

### Mapa de funciones principales

| Archivo | Función / Clase | Qué hace |
| --- | --- | --- |
| `src/lib/santa.ts` | `generarRespuesta(entrada, estrategia)` | Orquesta la generación de la respuesta de Santa delegando en la estrategia activa. |
| `src/lib/santa.ts` | `EstrategiaGeminiVertexAI.generar` | Llama a Gemini en Vertex AI vía ADC (`gemini-4-hydrogen`); si falta proyecto o falla, usa `respaldo.generar`. |
| `src/lib/santa.ts` | `EstrategiaPlantillasLocales.generar` | Elige al azar (`randomInt`) una plantilla cálida en español como respaldo local. |
| `src/lib/santa.ts` | `resumirExtracto(carta)` | Normaliza espacios y recorta un extracto breve de la carta para citarlo en plantillas. |
| `src/lib/santa.ts` | `guardarCarta` / `obtenerCartasRecientes` / `marcarCartaComoLeida` | Fachadas del dominio que delegan la persistencia en el `RepositorioCartas` activo. |
| `src/lib/firestore.ts` | `obtenerFirestore()` | Inicializa y reutiliza la instancia Singleton de `@google-cloud/firestore` con ADC. |
| `src/lib/firestore.ts` | `guardarCartaFirestore(entrada)` | Guarda una carta en la colección `cartas` asignando `createdAt` con `FieldValue.serverTimestamp()`. |
| `src/lib/firestore.ts` | `obtenerCartasRecientesFirestore(limite)` | Consulta las últimas `limite` cartas ordenadas por `createdAt` descendente proyectando solo campos públicos. |
| `src/lib/firestore.ts` | `RepositorioCartasFirestore` | Implementa `RepositorioCartas` (`guardar`, `listarRecientes`, `marcarLeida`) sobre Firestore. |
| `src/app/api/carta/route.ts` | `validarEntradaCarta(cuerpo)` | Valida y recorta `nombre`, `ciudad` y `carta` con retornos tempranos y límites de longitud. |
| `src/app/api/carta/route.ts` | `POST(request)` / `GET()` | `POST` genera respuesta y llama a `guardarCarta` (`503` si falla); `GET` llama a `obtenerCartasRecientes`. |
| `src/app/api/cartas/route.ts` | `GET()` | Endpoint dinámico (`force-dynamic`) que llama a `obtenerCartasRecientes(20)` proyectando solo campos públicos. |
| `src/app/api/carta/[id]/route.ts` | `esIdDocumentoValido(id)` / `PATCH` | Valida IDs de documento de Firestore y marca la carta como leída de forma idempotente. |
| `src/types/carta.ts` | `formatearFechaCarta(iso)` | Formatea fechas ISO a formato legible en español (`es-MX`), con texto seguro si falta la fecha. |
| `src/types/carta.ts` | `separarFirmaPostal(respuesta)` | Separa el cuerpo del mensaje de la firma final `"Santa Claus, Polo Norte"` para estilizarla en la postal. |
