/**
 * Migración v1 de la base de datos local (SQLite).
 * Fuente de verdad: docs/data-model.md — el SQL debe coincidir EXACTAMENTE.
 *
 * Este archivo es SOLO datos: la ejecución contra expo-sqlite
 * corresponde a la capa de Lógica (Paso B), no a esta capa.
 *
 * Reglas que el SQL garantiza a nivel de base de datos:
 * - valor_centavos es entero > 0 (CHECK).
 * - No hay columnas ni tablas de periodo: el mes se deriva de `fecha`.
 * - `fecha` está indexada para el filtro `BETWEEN primerDia AND ultimoDia`.
 */

export const MIGRACION_V1: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','salida','ambos'))
);`,
  `CREATE TABLE IF NOT EXISTS movements (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada','salida')),
  valor_centavos INTEGER NOT NULL CHECK (valor_centavos > 0),
  fecha TEXT NOT NULL,
  categoria_id TEXT NOT NULL REFERENCES categories(id),
  nota TEXT,
  creado_en TEXT NOT NULL
);`,
  `CREATE INDEX IF NOT EXISTS idx_movements_fecha ON movements(fecha);`,
];
