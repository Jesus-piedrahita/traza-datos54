/**
 * Utilidades de dinero del dominio financiero (funciones puras).
 *
 * Regla inviolable (RNF-3): el dinero es un entero en centavos.
 * Ningún valor monetario usa flotante en ninguna capa.
 */

const formateadorCOP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/**
 * Formatea un monto en centavos como moneda colombiana sin decimales.
 *
 * La salida exacta depende de la ICU del dispositivo (p. ej. "$ 1.200.000"
 * o "COP 1.200.000"); los consumidores no deben depender del prefijo,
 * solo de los dígitos agrupados con punto (es-CO).
 *
 * @param centavos monto entero en centavos (p. ej. 120000000 = $1.200.000)
 */
export function formatearCOP(centavos: number): string {
  return formateadorCOP.format(centavos / 100);
}
