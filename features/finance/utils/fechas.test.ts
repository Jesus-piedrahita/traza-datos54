import { rangoDelMes } from './fechas';

describe('rangoDelMes', () => {
  it('devuelve el rango completo de un mes de 31 días', () => {
    expect(rangoDelMes('2026-08-15')).toEqual(['2026-08-01', '2026-08-31']);
  });

  it('devuelve el rango completo de un mes de 30 días', () => {
    expect(rangoDelMes('2026-09-10')).toEqual(['2026-09-01', '2026-09-30']);
  });

  it('febrero tiene 29 días en año bisiesto', () => {
    expect(rangoDelMes('2024-02-10')).toEqual(['2024-02-01', '2024-02-29']);
  });

  it('febrero tiene 28 días en año no bisiesto', () => {
    expect(rangoDelMes('2026-02-10')).toEqual(['2026-02-01', '2026-02-28']);
  });

  it('maneja la transición diciembre → enero sin desbordar el año', () => {
    expect(rangoDelMes('2026-12-25')).toEqual(['2026-12-01', '2026-12-31']);
    expect(rangoDelMes('2027-01-05')).toEqual(['2027-01-01', '2027-01-31']);
  });

  it('da el mismo rango para cualquier día del mes', () => {
    expect(rangoDelMes('2026-08-01')).toEqual(rangoDelMes('2026-08-31'));
  });

  it('lanza error con formato inválido', () => {
    expect(() => rangoDelMes('12/08/2026')).toThrow();
    expect(() => rangoDelMes('2026-8-5')).toThrow();
  });
});
