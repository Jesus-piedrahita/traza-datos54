/**
 * useCategorias — todas las categorías ordenadas por nombre.
 * Re-consulta cuando cambia la versión del contexto (tras crear categoría).
 */
import { useEffect, useState } from 'react';
import { useFinanceContext, type EstadoDatos } from './financeContext';
import type { Category } from '../data/tipos';

export function useCategorias(): EstadoDatos<Category[]> {
  const { repos, version } = useFinanceContext();
  const [resultado, setResultado] = useState<EstadoDatos<Category[]>>({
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
        const datos = await repos.categorias.listar();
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
  }, [repos, version]);

  return resultado;
}
