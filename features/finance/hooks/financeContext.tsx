/**
 * Contexto del feature finance: invalida y comparte los repositorios.
 *
 * (design D3) Contador de versión: cuando una mutación termina, `invalidar()`
 * incrementa `version` y los hooks que dependen de ella re-consultan. Sin
 * invalidación las listas quedarían obsoletas tras crear/eliminar.
 *
 * Los repositorios se crean UNA vez al montar (getDb + factories, design D1).
 * El montaje de <FinanceProvider> en app/_layout.tsx es del Paso C (out of
 * scope), pero el provider queda listo para usarse.
 *
 * R-REP-10: este archivo y los hooks NO importan expo-sqlite; consumen la
 * capa data/.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getDb } from '../data/db';
import {
  createCategoryRepository,
  type CategoryRepository,
} from '../data/categoryRepository';
import {
  createMovementRepository,
  type MovementRepository,
} from '../data/movementRepository';

export interface Repositorios {
  movimientos: MovementRepository;
  categorias: CategoryRepository;
}

/** Resultado uniforme de consulta para los hooks del feature. */
export type EstadoDatos<T> =
  | { estado: 'cargando' }
  | { estado: 'listo'; datos: T }
  | { estado: 'error'; error: Error };

interface FinanceContextValue {
  repos: Repositorios | null;
  error: Error | null;
  version: number;
  invalidar: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [repos, setRepos] = useState<Repositorios | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const db = await getDb();
        if (!activo) {
          return;
        }
        setRepos({
          movimientos: createMovementRepository(db),
          categorias: createCategoryRepository(db),
        });
      } catch (e) {
        if (activo) {
          setError(e instanceof Error ? e : new Error(String(e)));
        }
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const invalidar = () => setVersion((versionActual) => versionActual + 1);

  return (
    <FinanceContext.Provider value={{ repos, error, version, invalidar }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinanceContext(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinanceContext debe usarse dentro de <FinanceProvider>');
  }
  return ctx;
}
