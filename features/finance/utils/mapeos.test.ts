import { mapearCategoria, mapearMovement } from './mapeos';
import type { FilaCategoria, FilaMovement } from './tipos';

const filaValida: FilaMovement = {
  id: 'mov-1',
  tipo: 'salida',
  valor_centavos: 450000,
  fecha: '2026-08-16',
  categoria_id: 'cat-1',
  nota: 'Almuerzo de trabajo',
  creado_en: '2026-08-16T12:00:00.000Z',
};

describe('mapearMovement', () => {
  it('convierte una fila SQL completa a la entidad camelCase', () => {
    expect(mapearMovement(filaValida)).toEqual({
      id: 'mov-1',
      tipo: 'salida',
      valorCentavos: 450000,
      fecha: '2026-08-16',
      categoriaId: 'cat-1',
      nota: 'Almuerzo de trabajo',
      creadoEn: '2026-08-16T12:00:00.000Z',
    });
  });

  it('convierte nota NULL en nota ausente (undefined)', () => {
    const movimiento = mapearMovement({ ...filaValida, nota: null });
    expect(movimiento.nota).toBeUndefined();
  });

  it('lanza error si falta un campo requerido', () => {
    const incompleta = { ...filaValida } as FilaMovement;
    delete (incompleta as Partial<FilaMovement>).valor_centavos;
    expect(() => mapearMovement(incompleta)).toThrow('Fila de movement incompleta');
  });
});

describe('mapearCategoria', () => {
  const filaCategoria: FilaCategoria = { id: 'cat-1', nombre: 'Transporte', tipo: 'salida' };

  it('convierte una fila SQL completa a la entidad', () => {
    expect(mapearCategoria(filaCategoria)).toEqual({
      id: 'cat-1',
      nombre: 'Transporte',
      tipo: 'salida',
    });
  });

  it('lanza error si falta un campo requerido', () => {
    const incompleta = { id: 'cat-1' } as FilaCategoria;
    expect(() => mapearCategoria(incompleta)).toThrow('Fila de category incompleta');
  });
});
