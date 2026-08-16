/**
 * Apertura y migración de la base de datos local (expo-sqlite).
 * Único lugar, junto con los repositorios, que importa `expo-sqlite`
 * (docs/architecture.md: ningún hook importa expo-sqlite directamente).
 *
 * - PRAGMAs en cada apertura: foreign_keys = ON, journal_mode = WAL.
 * - Migración versionada con `PRAGMA user_version` (v1 = MIGRACION_V1).
 */
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { MIGRACION_V1 } from './migracion';

let db: SQLiteDatabase | null = null;

/**
 * Devuelve la conexión singleton a `traza.db`, abriéndola la primera vez
 * (PRAGMAs + migración). Idempotente: las llamadas siguientes reutilizan
 * la misma instancia.
 */
export async function getDb(): Promise<SQLiteDatabase> {
  if (db) {
    return db;
  }
  const nueva = await openDatabaseAsync('traza.db');
  await nueva.execAsync('PRAGMA foreign_keys = ON;');
  await nueva.execAsync('PRAGMA journal_mode = WAL;');
  await migrar(nueva);
  db = nueva;
  return db;
}

/**
 * Aplica las migraciones versionadas. Idempotente: si `user_version` ya es
 * 1 no hace nada. Acepta la conexión por parámetro para poder probarse con
 * un fake (design D5) y para servir como `onInit` del SQLiteProvider (Paso C).
 */
export async function migrar(base: SQLiteDatabase): Promise<void> {
  const fila = await base.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = fila?.user_version ?? 0;
  if (version < 1) {
    for (const statement of MIGRACION_V1) {
      await base.execAsync(statement);
    }
    await base.execAsync('PRAGMA user_version = 1;');
  }
}
