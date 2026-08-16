/**
 * useDistribucion — distribución de gastos del mes de `fecha` por categoría,
 * con porcentaje calculado y ordenada de mayor a menor. Solo salidas.
 */
import { useEffect, useState } from 'react';
import { useFinanceContext, type EstadoDatos } from './financeContext';
import { conPorcentajes } from '../utils/distribucion';
import { rangoDelMes } from '../utils/fechas';
import type { CategoriaConPorcentaje } from '../utils/tipos';

export function useDistribucion(fecha: string): EstadoDatos<CategoriaConPorcentaje[]> {
  const { repos, version } = useFinanceContext();
  const [resultado, setResultado] = useState<EstadoDatos<CategoriaConPorcentaje[]>>({
    estado: 'cargando',
  });

  useEffect(() => {
    if (!repos) {
      return;
    }
    let activo = true;
    setResultado({ estado: 'cargando' });
    (async () => {
      try {
        const filas = await repos.movimientos.distribucionDelMes(rangoDelMes(fecha));
        if (activo) {
          setResultado({ estado: 'listo', datos: conPorcentajes(filas) });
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
