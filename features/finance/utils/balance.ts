/**
 * Balance del mes: entradas − salidas en centavos (entero).
 * Contrato (docs/architecture.md): recibe la agregación SQL (SUM por tipo),
 * nunca un array de movimientos.
 */
import type { BalanceFila } from './tipos';

export function calcularBalance(filas: BalanceFila[]): number {
  let entradas = 0;
  let salidas = 0;
  for (const fila of filas) {
    if (fila.tipo === 'entrada') {
      entradas += fila.totalCentavos;
    } else {
      salidas += fila.totalCentavos;
    }
  }
  return entradas - salidas;
}
