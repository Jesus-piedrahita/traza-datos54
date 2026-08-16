/**
 * useBalance — balance del mes de `fecha` (entradas − salidas, en centavos).
 * La agregación ocurre en SQL (balanceDelMes); aquí solo se aplica la
 * función pura calcularBalance.
 */
import { useEffect, useState } from 'react';
import { useFinanceContext, type EstadoDatos } from './financeContext';
import { calcularBalance } from '../utils/balance';
import { rangoDelMes } from '../utils/fechas';

export function useBalance(fecha: string): EstadoDatos<number> {
  const { repos, version } = useFinanceContext();
  const [resultado, setResultado] = useState<EstadoDatos<number>>({ estado: 'cargando' });

  useEffect(() => {
    if (!repos) {
      return;
    }
    let activo = true;
    setResultado({ estado: 'cargando' });
    (async () => {
      try {
        const filas = await repos.movimientos.balanceDelMes(rangoDelMes(fecha));
        if (activo) {
          setResultado({ estado: 'listo', datos: calcularBalance(filas) });
        }
      } catch (e) {
        if (activo) {
          setResultado({
            estado: 'error',
            error: e instanceof Error ? e : new Error(String(e)),
          });
        }
      }
    })();
    return () => {
      activo = false;
    };
  }, [repos, version, fecha]);

  return resultado;
}
