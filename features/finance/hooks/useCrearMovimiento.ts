/**
 * useCrearMovimiento — mutaciones del feature: crear y eliminar movimientos.
 * Cada mutación termina con `invalidar()` para que el contador de versión
 * del contexto fuerce la re-consulta de los hooks de lectura.
 */
import { useFinanceContext } from './financeContext';
import type { Movement } from '../data/tipos';
import type { MovimientoInput } from '../utils/validacion';

export function useCrearMovimiento() {
  const { repos, invalidar } = useFinanceContext();

  const crear = async (input: MovimientoInput): Promise<Movement> => {
    if (!repos) {
      throw new Error('Los repositorios aún no están disponibles');
    }
    const movimiento = await repos.movimientos.crear(input);
    invalidar();
    return movimiento;
  };

  const eliminar = async (id: string): Promise<void> => {
    if (!repos) {
      throw new Error('Los repositorios aún no están disponibles');
    }
    await repos.movimientos.eliminar(id);
    invalidar();
  };

  return { crear, eliminar };
}
