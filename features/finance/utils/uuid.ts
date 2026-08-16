/**
 * Generación de identificadores del dominio.
 * Fuente de verdad: docs/data-model.md — `id` es un uuid (expo-crypto).
 */
import * as Crypto from 'expo-crypto';

/**
 * Genera un UUIDv4 criptográficamente aleatorio.
 *
 * @returns string — p. ej. "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
 */
export function generarId(): string {
  return Crypto.randomUUID();
}
