import { construirMovimiento } from './movimientos';
import type { MovimientoInput } from './validacion';

// jest-expo no mockea el módulo nativo expo-crypto; se mockea aquí de forma
// puntual (design D5) con ids deterministas pero únicos y con formato v4.
jest.mock('expo-crypto', () => {
  let n = 0;
  return {
    randomUUID: () => {
      n += 1;
      return `9b1deb4d-3b7d-4bad-9bdd-${String(n).padStart(12, '0')}`;
    },
  };
});

/** Día local actual en 'YYYY-MM-DD' (mismo criterio que el schema). */
function hoyLocal(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function inputValido(): MovimientoInput {
  return {
    tipo: 'salida',
    valorCentavos: 450000,
    fecha: hoyLocal(),
    categoriaId: 'cat-1',
    nota: 'Almuerzo de trabajo',
  };
}

const REGEX_UUIDV4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('construirMovimiento', () => {
  it('construye una entidad completa con id UUIDv4 y creadoEn ISO 8601', () => {
    const movimiento = construirMovimiento(inputValido());
    expect(movimiento.tipo).toBe('salida');
    expect(movimiento.valorCentavos).toBe(450000);
    expect(movimiento.fecha).toBe(hoyLocal());
    expect(movimiento.categoriaId).toBe('cat-1');
    expect(movimiento.nota).toBe('Almuerzo de trabajo');
    expect(movimiento.id).toMatch(REGEX_UUIDV4);
    expect(new Date(movimiento.creadoEn).toISOString()).toBe(movimiento.creadoEn);
  });

  it('deja la nota ausente cuando el input no la trae', () => {
    const sinNota = inputValido();
    delete sinNota.nota;
    const movimiento = construirMovimiento(sinNota);
    expect('nota' in movimiento).toBe(false);
  });

  it('genera ids distintos en llamadas sucesivas', () => {
    const primero = construirMovimiento(inputValido()).id;
    const segundo = construirMovimiento(inputValido()).id;
    expect(primero).not.toBe(segundo);
  });
});
