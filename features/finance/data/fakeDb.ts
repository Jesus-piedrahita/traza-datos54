/**
 * Doble de `SQLiteDatabase` (expo-sqlite) para pruebas de los repositorios.
 * SOLO se importa desde archivos *.test.ts — no entra en el grafo de la app.
 *
 * (design D5: los repositorios se prueban con un fake db inyectado en la
 * factory, sin depender del mock del SDK nativo).
 *
 * El objeto retornado ES el estado: las closures de `db` y el test leen y
 * escriben la misma instancia. `getAllAsync` sirve las filas encoladas con
 * `encolarFilas`; para simular una violación UNIQUE se usa `setErrorRun`.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

type Fila = Record<string, unknown>;

export interface FakeDb {
  db: SQLiteDatabase;
  /** SQL ejecutado en orden, con prefijo del método (run/all/exec/first). */
  llamadas: string[];
  /** Parámetros del último runAsync/getAllAsync. */
  ultimosParametros: unknown[];
  /** Resultado del último getFirstAsync (PRAGMA user_version, etc.). */
  getFirstResult: Fila | null;
  /** Encola filas que servirá getAllAsync (una llamada por lote). */
  encolarFilas(filas: Fila[]): void;
  /** Lanza este error en el siguiente runAsync (violación UNIQUE). */
  setErrorRun(error: Error): void;
  /** Interno: filas pendientes de servir por getAllAsync. */
  colaFilas: Fila[][];
  /** Interno: error a lanzar en el siguiente runAsync. */
  errorRun: Error | null;
}

export function crearFakeDb(): FakeDb {
  const estado: FakeDb = {
    db: null as unknown as SQLiteDatabase,
    llamadas: [],
    ultimosParametros: [],
    getFirstResult: null,
    colaFilas: [],
    errorRun: null,
    encolarFilas(filas: Fila[]) {
      this.colaFilas.push(filas);
    },
    setErrorRun(error: Error) {
      this.errorRun = error;
    },
  };

  const db = {
    runAsync: async (sql: string, ...params: unknown[]) => {
      estado.llamadas.push(`run:${sql}`);
      estado.ultimosParametros = params;
      if (estado.errorRun) {
        throw estado.errorRun;
      }
      return { lastInsertRowId: 1, changes: 1 };
    },
    getAllAsync: async (sql: string, ...params: unknown[]) => {
      estado.llamadas.push(`all:${sql}`);
      estado.ultimosParametros = params;
      return estado.colaFilas.shift() ?? [];
    },
    getFirstAsync: async (sql: string) => {
      estado.llamadas.push(`first:${sql}`);
      return estado.getFirstResult;
    },
    execAsync: async (sql: string) => {
      estado.llamadas.push(`exec:${sql}`);
    },
  } as unknown as SQLiteDatabase;

  estado.db = db;
  return estado;
}
