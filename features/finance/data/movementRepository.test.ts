import { createMovementRepository } from './movementRepository';
import { crearFakeDb } from './fakeDb';
import type { MovimientoInput } from '../utils/validacion';

// jest-expo no mockea expo-crypto; ids deterministas y con formato v4.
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

describe('createMovementRepository.crear', () => {
  it('valida, construye y ejecuta el INSERT con todos los campos', async () => {
    const fake = crearFakeDb();
    const repo = createMovementRepository(fake.db);
    const movimiento = await repo.crear(inputValido());

    expect(fake.llamadas[0]).toContain('INSERT INTO movements');
    const [id, tipo, valor, fecha, categoriaId, nota, creadoEn] = fake.ultimosParametros;
    expect(movimiento.id).toBe(id);
    expect(tipo).toBe('salida');
    expect(valor).toBe(450000);
    expect(fecha).toBe(hoyLocal());
    expect(categoriaId).toBe('cat-1');
    expect(nota).toBe('Almuerzo de trabajo');
    expect(new Date(String(creadoEn)).toISOString()).toBe(String(creadoEn));
  });

  it('guarda nota como null cuando el input no la trae', async () => {
    const fake = crearFakeDb();
    const repo = createMovementRepository(fake.db);
    const sinNota = inputValido();
    delete sinNota.nota;
    await repo.crear(sinNota);
    const [, , , , , nota] = fake.ultimosParametros;
    expect(nota).toBeNull();
  });

  it('rechaza un input inválido sin tocar la base', async () => {
    const fake = crearFakeDb();
    const repo = createMovementRepository(fake.db);
    await expect(repo.crear({ ...inputValido(), valorCentavos: 0 })).rejects.toThrow(
      'El valor debe ser mayor que cero',
    );
    expect(fake.llamadas).toHaveLength(0);
  });
});

describe('createMovementRepository.listarPorMes', () => {
  it('une con categories y mapea filas a MovementConCategoria', async () => {
    const fake = crearFakeDb();
    fake.encolarFilas([
      {
        id: 'm1',
        tipo: 'salida',
        valor_centavos: 450000,
        fecha: '2026-08-16',
        categoria_id: 'cat-1',
        nota: null,
        creado_en: '2026-08-16T12:00:00.000Z',
        categoria_nombre: 'Comida',
      },
    ]);
    const repo = createMovementRepository(fake.db);
    const movimientos = await repo.listarPorMes(['2026-08-01', '2026-08-31']);

    expect(fake.llamadas[0]).toContain('JOIN categories');
    expect(fake.llamadas[0]).toContain('BETWEEN ? AND ?');
    expect(fake.llamadas[0]).toContain('ORDER BY m.fecha DESC');
    expect(movimientos).toHaveLength(1);
    expect(movimientos[0]).toEqual({
      id: 'm1',
      tipo: 'salida',
      valorCentavos: 450000,
      fecha: '2026-08-16',
      categoriaId: 'cat-1',
      creadoEn: '2026-08-16T12:00:00.000Z',
      categoriaNombre: 'Comida',
    });
    expect(movimientos[0].nota).toBeUndefined();
  });
});

describe('createMovementRepository.eliminar', () => {
  it('ejecuta DELETE por id', async () => {
    const fake = crearFakeDb();
    const repo = createMovementRepository(fake.db);
    await repo.eliminar('m1');
    expect(fake.llamadas[0]).toContain('DELETE FROM movements');
    expect(fake.llamadas[0]).toContain('WHERE id = ?');
    expect(fake.ultimosParametros).toEqual(['m1']);
  });
});

describe('createMovementRepository.balanceDelMes', () => {
  it('agrega por tipo con alias camelCase (alimenta calcularBalance)', async () => {
    const fake = crearFakeDb();
    fake.encolarFilas([
      { tipo: 'entrada', totalCentavos: 200000 },
      { tipo: 'salida', totalCentavos: 45000 },
    ]);
    const repo = createMovementRepository(fake.db);
    const filas = await repo.balanceDelMes(['2026-08-01', '2026-08-31']);

    expect(fake.llamadas[0]).toContain('GROUP BY tipo');
    expect(fake.llamadas[0]).toContain('AS totalCentavos');
    expect(filas).toEqual([
      { tipo: 'entrada', totalCentavos: 200000 },
      { tipo: 'salida', totalCentavos: 45000 },
    ]);
  });
});

describe('createMovementRepository.distribucionDelMes', () => {
  it('filtra solo salidas y agrupa por categoría con alias camelCase', async () => {
    const fake = crearFakeDb();
    fake.encolarFilas([
      { categoriaId: 'cat-1', categoriaNombre: 'Comida', totalCentavos: 70000 },
    ]);
    const repo = createMovementRepository(fake.db);
    const filas = await repo.distribucionDelMes(['2026-08-01', '2026-08-31']);

    expect(fake.llamadas[0]).toContain("m.tipo = 'salida'");
    expect(fake.llamadas[0]).toContain('GROUP BY m.categoria_id');
    expect(fake.llamadas[0]).toContain('ORDER BY totalCentavos DESC');
    expect(filas).toEqual([
      { categoriaId: 'cat-1', categoriaNombre: 'Comida', totalCentavos: 70000 },
    ]);
  });
});
