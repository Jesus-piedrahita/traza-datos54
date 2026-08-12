/**
 * Tipos del dominio financiero.
 * Fuente de verdad: docs/data-model.md
 *
 * Reglas que estos tipos materializan:
 * - El dinero es un entero en centavos, JAMÁS flotante (RNF-3).
 * - No existe entidad de tiempo: el mes es un filtro derivado de `fecha`.
 */

export type TipoMovimiento = 'entrada' | 'salida';

export interface Movement {
  id: string; // uuid (expo-crypto)
  tipo: TipoMovimiento;
  valorCentavos: number; // entero > 0
  fecha: string; // 'YYYY-MM-DD' (día local, sin hora)
  categoriaId: string; // FK → Category.id
  nota?: string; // opcional, ≤ 280
  creadoEn: string; // ISO 8601 con hora
}

export interface Category {
  id: string;
  nombre: string; // único, 1..50 — la crea el usuario
  tipo: TipoMovimiento | 'ambos';
}
