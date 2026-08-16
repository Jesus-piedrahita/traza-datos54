/**
 * Repositorio de categorías: único punto de contacto con SQL para la tabla
 * `categories`. Se construye por factory con la conexión inyectada (design D1).
 *
 * El nombre es UNIQUE en la base (docs/data-model.md); la violación se
 * traduce a un error de dominio "ya existe" vía esErrorDeUnicidad.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Category, TipoMovimiento } from './tipos';
import { esErrorDeUnicidad } from '../utils/errores';
import { mapearCategoria } from '../utils/mapeos';
import { generarId } from '../utils/uuid';
import { categoriaSchema } from '../utils/validacion';
import type { FilaCategoria } from '../utils/tipos';

export interface CategoryRepository {
  /** Valida e inserta la categoría; nombre duplicado → error de dominio. */
  crear(nombre: string, tipo: TipoMovimiento | 'ambos'): Promise<Category>;
  /** Todas las categorías ordenadas por nombre. */
  listar(): Promise<Category[]>;
}

export function createCategoryRepository(db: SQLiteDatabase): CategoryRepository {
  return {
    async crear(nombre, tipo) {
      const datos = categoriaSchema.parse({ nombre, tipo });
      const id = generarId();
      try {
        await db.runAsync('INSERT INTO categories (id, nombre, tipo) VALUES (?, ?, ?)', id, datos.nombre, datos.tipo);
      } catch (error) {
        if (esErrorDeUnicidad(error)) {
          throw new Error(`La categoría "${datos.nombre}" ya existe`);
        }
        throw error;
      }
      return { id, nombre: datos.nombre, tipo: datos.tipo };
    },

    async listar() {
      const filas = await db.getAllAsync<FilaCategoria>(
        'SELECT id, nombre, tipo FROM categories ORDER BY nombre',
      );
      return filas.map(mapearCategoria);
    },
  };
}
