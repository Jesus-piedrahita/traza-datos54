// expo-sqlite (módulo nativo) no resuelve en jest-expo; se mockea antes de
// importar db.ts para que no cargue el módulo real (design D5).
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: jest.fn() }));

import { migrar } from './db';
import { crearFakeDb } from './fakeDb';
import { MIGRACION_V1 } from './migracion';

describe('migrar', () => {
  it('aplica MIGRACION_V1 y fija user_version=1 cuando la base está en 0', async () => {
    const fake = crearFakeDb();
    fake.getFirstResult = { user_version: 0 };
    await migrar(fake.db);
    const ejecutados = fake.llamadas.filter((l) => l.startsWith('exec:'));
    expect(ejecutados).toEqual([
      ...MIGRACION_V1.map((s) => `exec:${s}`),
      'exec:PRAGMA user_version = 1;',
    ]);
    expect(fake.llamadas[0]).toBe('first:PRAGMA user_version');
  });

  it('es no-op cuando la base ya está en v1 (solo lee user_version)', async () => {
    const fake = crearFakeDb();
    fake.getFirstResult = { user_version: 1 };
    await migrar(fake.db);
    expect(fake.llamadas).toEqual(['first:PRAGMA user_version']);
  });

  it('trata una base sin user_version como v0 y migra', async () => {
    const fake = crearFakeDb();
    fake.getFirstResult = null;
    await migrar(fake.db);
    const ejecutados = fake.llamadas.filter((l) => l.startsWith('exec:'));
    expect(ejecutados).toHaveLength(MIGRACION_V1.length + 1);
  });
});
