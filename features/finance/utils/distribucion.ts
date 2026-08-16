/**
 * Distribución por categoría (solo salidas) con porcentaje calculado.
 * Porcentaje con 1 decimal; resultado ordenado de mayor a menor. Si el total
 * es 0 devuelve [] — evita NaN/Infinity por división entre cero.
 */
import type { CategoriaConPorcentaje, DistribucionFila } from './tipos';

export function conPorcentajes(filas: DistribucionFila[]): CategoriaConPorcentaje[] {
  const total = filas.reduce((suma, fila) => suma + fila.totalCentavos, 0);
  if (total <= 0) {
    return [];
  }
  return filas
    .map((fila) => ({
      ...fila,
      porcentaje: Math.round((fila.totalCentavos / total) * 1000) / 10,
    }))
    .sort((a, b) => b.totalCentavos - a.totalCentavos);
}
