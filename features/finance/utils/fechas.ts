/**
 * Utilidades de fechas del dominio financiero (funciones puras).
 *
 * El mes NO se persiste: es un filtro derivado de `fecha` ('YYYY-MM-DD').
 * Las consultas usan `WHERE fecha BETWEEN primerDia AND ultimoDia`.
 */

const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Devuelve el rango [primerDía, últimoDía] del mes de `fecha`.
 *
 * IMPORTANTE (timezone): NO se construye `new Date(fechaString)` porque
 * 'YYYY-MM-DD' se parsea como UTC y en zonas negativas retrocede un día.
 * Se extraen año/mes con split y el último día se calcula con
 * `new Date(anio, mes, 0).getDate()` (día 0 del mes siguiente = último
 * día del mes actual; `mes` es 1-based en esta fórmula).
 *
 * @param fecha día cualquiera en formato 'YYYY-MM-DD'
 * @returns tupla [primerDía, últimoDía] en formato 'YYYY-MM-DD'
 */
export function rangoDelMes(fecha: string): [string, string] {
  if (!REGEX_FECHA.test(fecha)) {
    throw new Error(`Fecha con formato inválido (se espera YYYY-MM-DD): "${fecha}"`);
  }
  const [anio, mes] = fecha.split('-').map(Number);
  const ultimoDia = new Date(anio, mes, 0).getDate();
  const anioStr = String(anio).padStart(4, '0');
  const mesStr = String(mes).padStart(2, '0');
  return [`${anioStr}-${mesStr}-01`, `${anioStr}-${mesStr}-${String(ultimoDia).padStart(2, '0')}`];
}
