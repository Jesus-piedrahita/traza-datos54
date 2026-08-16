/**
 * Construcción de la entidad Movement a partir de un input YA VALIDADO.
 * Precondición: el llamador ejecuta `movimientoSchema.parse` antes de llegar
 * aquí (docs/architecture.md: la validación vive en utils y se ejecuta antes
 * del repositorio). Esta función no revalida.
 */
import type { Movement } from '../data/tipos';
import type { MovimientoInput } from './validacion';
import { generarId } from './uuid';

/**
 * Construye un Movement completo: asigna un uuid (expo-crypto) y `creadoEn`
 * en ISO 8601 con hora. La nota opcional queda ausente cuando el input no la
 * trae (no se convierte en string vacío).
 */
export function construirMovimiento(input: MovimientoInput): Movement {
  const base: Omit<Movement, 'id' | 'nota' | 'creadoEn'> = {
    tipo: input.tipo,
    valorCentavos: input.valorCentavos,
    fecha: input.fecha,
    categoriaId: input.categoriaId,
  };
  return {
    ...base,
    id: generarId(),
    ...(input.nota !== undefined ? { nota: input.nota } : {}),
    creadoEn: new Date().toISOString(),
  };
}
