import { esErrorDeUnicidad } from './errores';

describe('esErrorDeUnicidad', () => {
  it('devuelve true ante una violación UNIQUE en el mensaje', () => {
    const error = new Error('UNIQUE constraint failed: categories.nombre');
    expect(esErrorDeUnicidad(error)).toBe(true);
  });

  it('devuelve true ante un código SQLITE_CONSTRAINT_UNIQUE', () => {
    const error = { code: 'SQLITE_CONSTRAINT_UNIQUE', message: 'constraint failed' };
    expect(esErrorDeUnicidad(error)).toBe(true);
  });

  it('devuelve false para null y undefined', () => {
    expect(esErrorDeUnicidad(null)).toBe(false);
    expect(esErrorDeUnicidad(undefined)).toBe(false);
  });

  it('devuelve false para un error genérico', () => {
    expect(esErrorDeUnicidad(new Error('no such table: movements'))).toBe(false);
  });

  it('devuelve false para valores que no son objetos', () => {
    expect(esErrorDeUnicidad('UNIQUE')).toBe(false);
  });
});
