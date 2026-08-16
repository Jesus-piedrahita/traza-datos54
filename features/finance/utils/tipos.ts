/**
 * Tipos auxiliares de la capa de Lógica (funciones puras y repositorios).
 * Fuente de verdad de las entidades del dominio: features/finance/data/tipos.ts
 * (docs/data-model.md). Aquí viven los tipos de FILA SQL (snake_case), los
 * tipos de agregación y los tipos compuestos que los repositorios producen.
 */

import type { Category, Movement, TipoMovimiento } from '../data/tipos';

/** Fila de la tabla movements tal como la devuelve expo-sqlite (snake_case). */
export interface FilaMovement {
  id: string;
  tipo: TipoMovimiento;
  valor_centavos: number;
  fecha: string;
  categoria_id: string;
  nota: string | null;
  creado_en: string;
}

/** Fila de la tabla categories tal como la devuelve expo-sqlite. */
export interface FilaCategoria {
  id: string;
  nombre: string;
  tipo: TipoMovimiento | 'ambos';
}

/** Movement listado con el nombre de su categoría (JOIN categories). */
export interface MovementConCategoria extends Movement {
  categoriaNombre: string;
}

/** Agregación por tipo para el balance del mes (SUM GROUP BY tipo). */
export interface BalanceFila {
  tipo: TipoMovimiento;
  totalCentavos: number;
}

/** Agregación por categoría para la distribución (SUM GROUP BY, solo salidas). */
export interface DistribucionFila {
  categoriaId: string;
  categoriaNombre: string;
  totalCentavos: number;
}

/** Distribución por categoría con porcentaje calculado. */
export interface CategoriaConPorcentaje extends DistribucionFila {
  porcentaje: number;
}
