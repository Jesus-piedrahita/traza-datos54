/**
 * Repositorio de movimientos: único punto de contacto con SQL para la
 * tabla `movements`. Se construye por factory con la conexión inyectada
 * (design D1) para poder probarse con un fake db.
 *
 * Reglas de negocio aplicadas aquí:
 * - Nada llega a SQL sin pasar por `movimientoSchema` (docs/architecture.md).
 * - El balance y la distribución se agregan en SQL (SUM/GROUP BY), nunca
 *   iterando arrays en JS.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Movement } from './tipos';
import { mapearMovement } from '../utils/mapeos';
import { construirMovimiento } from '../utils/movimientos';
import { movimientoSchema, type MovimientoInput } from '../utils/validacion';
import type { BalanceFila, DistribucionFila, FilaMovement, MovementConCategoria } from '../utils/tipos';

export interface MovementRepository {
  /** Valida, construye la entidad e inserta el movimiento. */
  crear(input: MovimientoInput): Promise<Movement>;
  /** Movimientos del rango de fechas con nombre de categoría, fecha DESC. */
  listarPorMes(rango: [string, string]): Promise<MovementConCategoria[]>;
  /** Elimina por id; id inexistente es no-op. */
  eliminar(id: string): Promise<void>;
  /** SUM(valor_centavos) por tipo dentro del rango (alimenta calcularBalance). */
  balanceDelMes(rango: [string, string]): Promise<BalanceFila[]>;
  /** SUM por categoría, SOLO salidas, dentro del rango (alimenta conPorcentajes). */
  distribucionDelMes(rango: [string, string]): Promise<DistribucionFila[]>;
}

export function createMovementRepository(db: SQLiteDatabase): MovementRepository {
  return {
    async crear(input) {
      const datos = movimientoSchema.parse(input);
      const movimiento = construirMovimiento(datos);
      await db.runAsync(
        `INSERT INTO movements (id, tipo, valor_centavos, fecha, categoria_id, nota, creado_en)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        movimiento.id,
        movimiento.tipo,
        movimiento.valorCentavos,
        movimiento.fecha,
        movimiento.categoriaId,
        movimiento.nota ?? null,
        movimiento.creadoEn,
      );
      return movimiento;
    },

    async listarPorMes([desde, hasta]) {
      const filas = await db.getAllAsync<FilaMovement & { categoria_nombre: string }>(
        `SELECT m.*, c.nombre AS categoria_nombre
         FROM movements m
         JOIN categories c ON c.id = m.categoria_id
         WHERE m.fecha BETWEEN ? AND ?
         ORDER BY m.fecha DESC, m.creado_en DESC`,
        desde,
        hasta,
      );
      return filas.map((fila) => ({
        ...mapearMovement(fila),
        categoriaNombre: fila.categoria_nombre,
      }));
    },

    async eliminar(id) {
      await db.runAsync('DELETE FROM movements WHERE id = ?', id);
    },

    async balanceDelMes([desde, hasta]) {
      return db.getAllAsync<BalanceFila>(
        `SELECT tipo, SUM(valor_centavos) AS totalCentavos
         FROM movements
         WHERE fecha BETWEEN ? AND ?
         GROUP BY tipo`,
        desde,
        hasta,
      );
    },

    async distribucionDelMes([desde, hasta]) {
      return db.getAllAsync<DistribucionFila>(
        `SELECT m.categoria_id AS categoriaId, c.nombre AS categoriaNombre,
                SUM(m.valor_centavos) AS totalCentavos
         FROM movements m
         JOIN categories c ON c.id = m.categoria_id
         WHERE m.tipo = 'salida' AND m.fecha BETWEEN ? AND ?
         GROUP BY m.categoria_id, c.nombre
         ORDER BY totalCentavos DESC`,
        desde,
        hasta,
      );
    },
  };
}
