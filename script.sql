-- Esquema PostgreSQL para Cloud SQL for PostgreSQL.
-- La aplicacion genera el UUID y lo envia al insertar cada carta.
--
-- Modelo entidad-relacion (Mermaid):
-- erDiagram
--   CARTAS {
--     uuid id PK
--     varchar nombre
--     varchar ciudad
--     text contenido
--     text respuesta
--     boolean leida
--     timestamptz creada_en
--     timestamptz leida_en
--   }
-- No hay relaciones entre tablas: cada carta almacena los datos del remitente,
-- ya que el sistema no tiene una identidad estable de remitente.

-- verificamos si la base de datos ya existe y la creamos si no existe
-- CREATEDB --IF-NOT-EXISTS correspondencia_santa;

CREATE TABLE IF NOT EXISTS cartas (
    id UUID PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL,
    ciudad VARCHAR(80) NOT NULL,
    contenido TEXT NOT NULL,
    respuesta TEXT NOT NULL,
    leida BOOLEAN NOT NULL DEFAULT FALSE,
    creada_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    leida_en TIMESTAMPTZ,
    CONSTRAINT cartas_nombre_no_vacio CHECK (char_length(btrim(nombre)) > 0),
    CONSTRAINT cartas_ciudad_no_vacia CHECK (char_length(btrim(ciudad)) > 0),
    CONSTRAINT cartas_contenido_longitud CHECK (
        char_length(btrim(contenido)) BETWEEN 1 AND 500
    ),
    CONSTRAINT cartas_respuesta_no_vacia CHECK (char_length(btrim(respuesta)) > 0),
    CONSTRAINT cartas_estado_lectura_coherente CHECK (
        (leida = FALSE AND leida_en IS NULL)
        OR (leida = TRUE AND leida_en IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_cartas_creada_en_desc
    ON cartas (creada_en DESC);

CREATE INDEX IF NOT EXISTS idx_cartas_leida_creada_en_desc
    ON cartas (leida, creada_en DESC);
