import { categoriaSchema, movimientoSchema } from './validacion';

/** Día local actual en 'YYYY-MM-DD' (réplica del criterio del schema). */
function hoyLocal(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/** Día local de mañana en 'YYYY-MM-DD'. */
function mananaLocal(): string {
  const ahora = new Date();
  ahora.setDate(ahora.getDate() + 1);
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

const movimientoValido = {
  tipo: 'salida',
  valorCentavos: 450000,
  fecha: hoyLocal(),
  categoriaId: 'cat-123',
  nota: 'Almuerzo de trabajo',
};

describe('movimientoSchema', () => {
  it('acepta un movimiento válido completo', () => {
    const resultado = movimientoSchema.safeParse(movimientoValido);
    expect(resultado.success).toBe(true);
  });

  it('acepta la nota omitida (opcional)', () => {
    const { nota: _nota, ...sinNota } = movimientoValido;
    expect(movimientoSchema.safeParse(sinNota).success).toBe(true);
  });

  it('acepta los bordes: valorCentavos = 1, nota de 280 caracteres y fecha de hoy', () => {
    const borde = { ...movimientoValido, valorCentavos: 1, nota: 'x'.repeat(280) };
    expect(movimientoSchema.safeParse(borde).success).toBe(true);
  });

  it.each([
    ['cero', 0],
    ['negativo', -100],
    ['flotante', 1500.5],
  ])('rechaza valorCentavos %s', (_caso, valorCentavos) => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, valorCentavos });
    expect(resultado.success).toBe(false);
  });

  it('rechaza una fecha futura (mañana)', () => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, fecha: mananaLocal() });
    expect(resultado.success).toBe(false);
  });

  it('rechaza una fecha inexistente en el calendario (2026-02-30)', () => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, fecha: '2026-02-30' });
    expect(resultado.success).toBe(false);
  });

  it('rechaza un formato de fecha incorrecto', () => {
    expect(movimientoSchema.safeParse({ ...movimientoValido, fecha: '12/08/2026' }).success).toBe(false);
    expect(movimientoSchema.safeParse({ ...movimientoValido, fecha: '2026-8-5' }).success).toBe(false);
  });

  it('rechaza un tipo inexistente', () => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, tipo: 'ambos' });
    expect(resultado.success).toBe(false);
  });

  it('rechaza categoriaId vacío', () => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, categoriaId: '' });
    expect(resultado.success).toBe(false);
  });

  it('rechaza una nota de 281 caracteres', () => {
    const resultado = movimientoSchema.safeParse({ ...movimientoValido, nota: 'x'.repeat(281) });
    expect(resultado.success).toBe(false);
  });
});

describe('categoriaSchema', () => {
  it('acepta una categoría válida', () => {
    const resultado = categoriaSchema.safeParse({ nombre: 'Transporte', tipo: 'salida' });
    expect(resultado.success).toBe(true);
  });

  it.each([1, 50])('acepta nombre de exactamente %i caracteres (borde)', (largo) => {
    const resultado = categoriaSchema.safeParse({ nombre: 'a'.repeat(largo), tipo: 'ambos' });
    expect(resultado.success).toBe(true);
  });

  it('rechaza nombre vacío', () => {
    expect(categoriaSchema.safeParse({ nombre: '', tipo: 'entrada' }).success).toBe(false);
  });

  it('rechaza nombre de 51 caracteres', () => {
    const resultado = categoriaSchema.safeParse({ nombre: 'a'.repeat(51), tipo: 'entrada' });
    expect(resultado.success).toBe(false);
  });

  it('rechaza un tipo inexistente', () => {
    const resultado = categoriaSchema.safeParse({ nombre: 'Salud', tipo: 'mixto' });
    expect(resultado.success).toBe(false);
  });
});
