import { calcularBalance } from './balance';
import type { BalanceFila } from './tipos';

describe('calcularBalance', () => {
  it('calcula entradas − salidas con ambos tipos', () => {
    const filas: BalanceFila[] = [
      { tipo: 'entrada', totalCentavos: 200000 },
      { tipo: 'salida', totalCentavos: 45000 },
    ];
    expect(calcularBalance(filas)).toBe(155000);
  });

  it('devuelve un balance negativo cuando las salidas superan las entradas', () => {
    const filas: BalanceFila[] = [
      { tipo: 'entrada', totalCentavos: 10000 },
      { tipo: 'salida', totalCentavos: 25000 },
    ];
    expect(calcularBalance(filas)).toBe(-15000);
  });

  it('suma múltiples filas del mismo tipo', () => {
    const filas: BalanceFila[] = [
      { tipo: 'entrada', totalCentavos: 1000 },
      { tipo: 'entrada', totalCentavos: 2000 },
      { tipo: 'salida', totalCentavos: 500 },
    ];
    expect(calcularBalance(filas)).toBe(2500);
  });

  it('devuelve 0 con agregación vacía', () => {
    expect(calcularBalance([])).toBe(0);
  });

  it('devuelve el total de entradas cuando no hay salidas', () => {
    const filas: BalanceFila[] = [{ tipo: 'entrada', totalCentavos: 500000 }];
    expect(calcularBalance(filas)).toBe(500000);
  });
});
