# La Correspondencia de Santa _(correspondencia-santa)_

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)
[![Vertex AI](https://img.shields.io/badge/Google_Cloud-Vertex_AI-4285f4?logo=googlecloud)](https://cloud.google.com/vertex-ai)
[![Cloud Run](https://img.shields.io/badge/Deploy-Cloud_Run-34a853?logo=googlecloud)](https://cloud.google.com/run)

Cartas navideñas a Santa con respuestas personalizadas de Gemini en Vertex AI.

Aplicación web en español para enviar una carta, recibir una postal festiva y consultar las cartas recientes. Si Gemini no está disponible, utiliza plantillas locales.

## Contenido

- [Seguridad](#seguridad)
- [Antecedentes](#antecedentes)
- [Instalación](#instalación)
- [Uso](#uso)
- [Funciones](#funciones)
- [Configuración](#configuración)
- [Verificación](#verificación)
- [Despliegue](#despliegue)
- [API](#api)
- [Contribuciones](#contribuciones)
- [Licencia](#licencia)

## Seguridad

No subas credenciales ni archivos `.env*` al repositorio. La API no incluye autenticación ni moderación y el despliegue de ejemplo permite acceso público; las cartas recientes son visibles públicamente. Limita el acceso antes de compartir la URL. Configura alertas de presupuesto: notifican, pero no detienen los cargos.

## Antecedentes

El proyecto ofrece una experiencia navideña sencilla, desde la escritura de una carta hasta su postal de respuesta. Usa Next.js para la interfaz y la API, `@google/genai` con Vertex AI para generar respuestas y plantillas locales como alternativa. La autenticación de Google Cloud se realiza mediante ADC, sin API keys.

## Instalación

Requiere Node.js 22+, npm 10+ y PostgreSQL. Desde la raíz del proyecto:

```bash
npm install
```

Para desarrollo local con Gemini también se necesita Google Cloud CLI, Vertex AI API habilitada y permisos `roles/aiplatform.user` para la identidad ADC.

## Uso

Crea `.env.local` a partir del ejemplo, configura `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` para tu PostgreSQL local, y crea el esquema:

```bash
cp .env.example .env.local
```

Después de configurar esas variables en `.env.local`, ejecuta:

```bash
set -a
. ./.env.local
set +a
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f script.sql
npm run dev
```

Para habilitar Gemini localmente, autentícate primero y configura `GOOGLE_CLOUD_PROJECT` en `.env.local`:

```bash
gcloud auth application-default login
```

Abre <http://localhost:3000> y completa el formulario. Sin un proyecto de Vertex AI configurado, la aplicación responde con plantillas locales; PostgreSQL sí es necesario para guardar y consultar cartas.

## Funciones

- Formulario validado: nombre y ciudad de hasta 80 caracteres; carta de hasta 500.
- Postal con respuesta de Gemini 4 Hydrogen o plantilla local de respaldo.
- Cartas guardadas permanentemente en PostgreSQL y lista de hasta 50 cartas recientes.
- Estado de lectura persistido y acción para marcar cada carta como leída.
- Estribillo reconocible de "Jingle Bells" con cascabeles en bucle y control de bocina fijo en la esquina superior; al pasar el mouse se expande para mostrar cómo silenciarla.
- La aplicación intenta reproducir la música al cargar; si el navegador bloquea autoplay, comienza al pulsar "Entrar ahora" o el icono de bocina.
- Interfaz adaptable con animaciones navideñas y soporte para movimiento reducido.

## Configuración

Define estas variables en `.env.local` para desarrollo o en el servicio para producción:

| Variable | Descripción | Valor predeterminado |
| --- | --- | --- |
| `GOOGLE_CLOUD_PROJECT` | ID de proyecto; también se acepta `GCLOUD_PROJECT` | Requerido para Gemini |
| `GOOGLE_CLOUD_LOCATION` | Ubicación del endpoint de Gemini | `global` |
| `GEMINI_MODEL` | Modelo generativo | `gemini-4-hydrogen` |
| `DATABASE_URL` | Cadena alternativa de conexión PostgreSQL; se usa si `DB_HOST` está vacío | Sin valor predeterminado |
| `DB_HOST` | Host PostgreSQL local; si se define, tiene prioridad sobre `DATABASE_URL` | Vacío |
| `DB_PORT` | Puerto PostgreSQL local | `5432` |
| `INSTANCE_CONNECTION_NAME` | Nombre de instancia `proyecto:region:instancia` para Cloud SQL Connector | Requerido en Cloud Run |
| `DB_USER` | Usuario PostgreSQL | Requerido en Cloud Run |
| `DB_PASSWORD` | Contraseña PostgreSQL; en producción debe venir de Secret Manager | Requerido en Cloud Run |
| `DB_NAME` | Base de datos PostgreSQL | Requerido en Cloud Run |
| `DB_IP_TYPE` | Tipo de IP de la instancia: `PUBLIC`, `PRIVATE` o `PSC` | `PUBLIC` |

`global` es la ubicación de Gemini; no es la región donde se ejecuta Cloud Run.

## Verificación

Ejecuta los chequeos y la compilación:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Para iniciar la compilación de producción localmente, ejecuta `npm start`; el servidor queda disponible en <http://localhost:3000>.

## Despliegue

Habilita Vertex AI API y Cloud SQL Admin API. Asigna `roles/aiplatform.user` y `roles/cloudsql.client` a la cuenta de servicio de Cloud Run. Crea la instancia y base de datos PostgreSQL, ejecuta `script.sql` una vez y guarda la contraseña en Secret Manager como `correspondencia-db-password`. Sustituye los valores de ejemplo:

```bash
gcloud run deploy correspondencia-santa \
  --project=tu-id-de-proyecto \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="GOOGLE_CLOUD_PROJECT=tu-id-de-proyecto,GOOGLE_CLOUD_LOCATION=global,GEMINI_MODEL=gemini-4-hydrogen,INSTANCE_CONNECTION_NAME=tu-id-de-proyecto:us-central1:tu-instancia,DB_USER=correspondencia,DB_NAME=correspondencia,DB_IP_TYPE=PUBLIC" \
  --set-secrets="DB_PASSWORD=correspondencia-db-password:latest"
```

Cloud Run usa `us-central1`; el endpoint de Gemini usa `global`.

## API

- `GET /api/carta`: devuelve las cartas recientes.
- `POST /api/carta`: valida y guarda una carta, genera la respuesta y devuelve el registro junto con el texto postal.
- `PATCH /api/carta/{id}`: marca como leída la carta identificada por UUID; la operación es idempotente.

Ejemplo de envío local:

```bash
curl -X POST http://localhost:3000/api/carta \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Jaime","ciudad":"Guatemala","carta":"Quisiera pedir paz para el mundo."}'
```

Los tres campos (`nombre`, `ciudad`, `carta`) son obligatorios. Sus límites son 80, 80 y 500 caracteres. Una entrada inválida devuelve HTTP `400`; un envío correcto devuelve HTTP `201`.

## Contribuciones

Para preguntas o reportes, abre un issue en el repositorio. Se aceptan pull requests; antes de enviarlos, ejecuta los comandos de verificación indicados arriba y describe el cambio realizado.

## Licencia

`UNLICENSED`. Titular: autoría del repositorio. No se concede permiso de redistribución o uso bajo una licencia abierta.