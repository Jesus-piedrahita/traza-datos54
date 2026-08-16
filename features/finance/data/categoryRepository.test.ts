import { createCategoryRepository } from './categoryRepository';
import { crearFakeDb } from './fakeDb';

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

const REGEX_UUIDV4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('createCategoryRepository.crear', () => {
  it('inserta la categoría con uuid y devuelve la entidad', async () => {
    const fake = crearFakeDb();
    const repo = createCategoryRepository(fake.db);
    const categoria = await repo.crear('Transporte', 'salida');

    expect(fake.llamadas[0]).toContain('INSERT INTO categories');
    expect(fake.llamadas[0]).toContain('(id, nombre, tipo)');
    const [id, nombre, tipo] = fake.ultimosParametros;
    expect(id).toMatch(REGEX_UUIDV4);
    expect(nombre).toBe('Transporte');
    expect(tipo).toBe('salida');
    expect(categoria).toEqual({ id, nombre: 'Transporte', tipo: 'salida' });
  });

  it('traduce la violación UNIQUE a error de dominio "ya existe"', async () => {
    const fake = crearFakeDb();
    fake.setErrorRun(new Error('UNIQUE constraint failed: categories.nombre'));
    const repo = createCategoryRepository(fake.db);
    await expect(repo.crear('Transporte', 'salida')).rejects.toThrow('ya existe');
  });

  it('rechaza un nombre vacío sin tocar la base', async () => {
    const fake = crearFakeDb();
    const repo = createCategoryRepository(fake.db);
    await expect(repo.crear('', 'salida')).rejects.toThrow('El nombre es obligatorio');
    expect(fake.llamadas).toHaveLength(0);
  });
});

describe('createCategoryRepository.listar', () => {
  it('mapea filas SQL a entidades y ejecuta ORDER BY nombre', async () => {
    const fake = crearFakeDb();
    fake.encolarFilas([
      { id: 'c1', nombre: 'Transporte', tipo: 'salida' },
      { id: 'c2', nombre: 'Comida', tipo: 'salida' },
    ]);
    const repo = createCategoryRepository(fake.db);
    const categorias = await repo.listar();

    expect(categorias).toEqual([
      { id: 'c1', nombre: 'Transporte', tipo: 'salida' },
      { id: 'c2', nombre: 'Comida', tipo: 'salida' },
    ]);
    expect(fake.llamadas[0]).toContain('ORDER BY nombre');
  });
});
