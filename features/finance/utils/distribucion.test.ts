import { conPorcentajes } from './distribucion';
import type { DistribucionFila } from './tipos';

describe('conPorcentajes', () => {
  it('agrega porcentajes que suman ≈100 y ordena de mayor a menor', () => {
    const filas: DistribucionFila[] = [
      { categoriaId: 'c2', categoriaNombre: 'Comida', totalCentavos: 70000 },
      { categoriaId: 'c1', categoriaNombre: 'Transporte', totalCentavos: 30000 },
    ];
    const resultado = conPorcentajes(filas);
    expect(resultado.map((r) => r.categoriaNombre)).toEqual(['Comida', 'Transporte']);
    expect(resultado[0].porcentaje).toBe(70);
    expect(resultado[1].porcentaje).toBe(30);
    const suma = resultado.reduce((acc, r) => acc + r.porcentaje, 0);
    expect(suma).toBeCloseTo(100, 5);
  });

  it('redondea a 1 decimal', () => {
    const filas: DistribucionFila[] = [
      { categoriaId: 'c1', categoriaNombre: 'A', totalCentavos: 6667 },
      { categoriaId: 'c2', categoriaNombre: 'B', totalCentavos: 3333 },
    ];
    const resultado = conPorcentajes(filas);
    expect(resultado[0].porcentaje).toBe(66.7);
    expect(resultado[1].porcentaje).toBe(33.3);
  });

  it('una sola categoría es el 100%', () => {
    const filas: DistribucionFila[] = [
      { categoriaId: 'c1', categoriaNombre: 'Transporte', totalCentavos: 12345 },
    ];
    const resultado = conPorcentajes(filas);
    expect(resultado).toHaveLength(1);
    expect(resultado[0].porcentaje).toBe(100);
  });

  it('devuelve [] cuando el total es 0 (evita NaN/Infinity)', () => {
    const filas: DistribucionFila[] = [
      { categoriaId: 'c1', categoriaNombre: 'Sin gastos', totalCentavos: 0 },
    ];
    expect(conPorcentajes(filas)).toEqual([]);
  });

  it('devuelve [] con distribución vacía', () => {
    expect(conPorcentajes([])).toEqual([]);
  });
});
