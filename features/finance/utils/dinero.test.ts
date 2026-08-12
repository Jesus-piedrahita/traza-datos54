import { formatearCOP } from './dinero';

// La salida exacta de Intl.NumberFormat varía según la ICU del entorno
// ("$ 1.200.000", "COP 1.200.000", etc.). Las aserciones son tolerantes:
// verifican los dígitos agrupados con punto (es-CO), no el prefijo exacto.

describe('formatearCOP', () => {
  it('formatea un valor típico con separador de miles', () => {
    // 120000000 centavos = $1.200.000
    expect(formatearCOP(120000000)).toContain('1.200.000');
  });

  it('formatea cero sin romperse', () => {
    const resultado = formatearCOP(0);
    expect(typeof resultado).toBe('string');
    expect(resultado).toContain('0');
  });

  it('formatea un valor grande agrupando todos los miles', () => {
    // 99999999900 centavos = $999.999.999
    expect(formatearCOP(99999999900)).toContain('999.999.999');
  });

  it('no muestra decimales (es-CO, maximumFractionDigits: 0)', () => {
    expect(formatearCOP(120000000)).not.toMatch(/[.,]\d{2}\D*$/);
  });
});
