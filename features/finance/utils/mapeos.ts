/**
 * Mapeo de filas SQL (snake_case) a entidades del dominio (camelCase).
 * Función pura: sin I/O, sin estado — usada por los repositorios.
 */
import type { Category, Movement } from '../data/tipos';
import type { FilaCategoria, FilaMovement } from './tipos';

/**
 * Convierte una fila de `movements` en la entidad Movement.
 * `nota` NULL se convierte en `nota` ausente (undefined). Si falta un campo
 * requerido, lanza error: una fila incompleta es un error de datos, no un
 * valor válido que propagar.
 */
export function mapearMovement(fila: FilaMovement): Movement {
  const { id, tipo, valor_centavos, fecha, categoria_id, nota, creado_en } = fila;
  if (
    id == null ||
    tipo == null ||
    valor_centavos == null ||
    fecha == null ||
    categoria_id == null ||
    creado_en == null
  ) {
    throw new Error(`Fila de movement incompleta: ${JSON.stringify(fila)}`);
  }
  return {
    id,
    tipo,
    valorCentavos: valor_centavos,
    fecha,
    categoriaId: categoria_id,
    nota: nota ?? undefined,
    creadoEn: creado_en,
  };
}

/** Convierte una fila de `categories` en la entidad Category. */
export function mapearCategoria(fila: FilaCategoria): Category {
  const { id, nombre, tipo } = fila;
  if (id == null || nombre == null || tipo == null) {
    throw new Error(`Fila de category incompleta: ${JSON.stringify(fila)}`);
  }
  return { id, nombre, tipo };
}
