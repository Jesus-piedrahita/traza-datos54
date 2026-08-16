/**
 * useMovements — movimientos del mes de `fecha` con nombre de categoría.
 * Re-consulta cuando cambia la versión del contexto (tras una mutación) o el
 * día de referencia (el mes se deriva de él, RNF: no existe entidad mes).
 */
import { useEffect, useState } from 'react';
import { useFinanceContext, type EstadoDatos } from './financeContext';
import { rangoDelMes } from '../utils/fechas';
import type { MovementConCategoria } from '../utils/tipos';

export function useMovements(fecha: string): EstadoDatos<MovementConCategoria[]> {
  const { repos, version } = useFinanceContext();
  const [resultado, setResultado] = useState<EstadoDatos<MovementConCategoria[]>>({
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
        const datos = await repos.movimientos.listarPorMes(rangoDelMes(fecha));
        if (activo) {
          setResultado({ estado: 'listo', datos });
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
