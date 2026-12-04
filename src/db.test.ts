import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { exportAll, importAll, put, validateBackup } from './db';

describe('copia de seguridad', () => {
  it('exporta e importa sin perder datos', async () => {
    await put('baby', { id: 'baby', name: 'Lucía', birthDate: '2026-01-15' });
    await put('memories', { id: 'm1', date: '2026-02-01', title: 'Hola', text: 'Primer paseo', photos: [], createdAt: 1 });
    const backup = await exportAll();
    expect(validateBackup(backup)).toBe(true);
    const json = JSON.parse(JSON.stringify(backup));
    await importAll({ ...json, memories: [] });
    expect((await exportAll()).memories).toHaveLength(0);
    await importAll(json);
    const again = await exportAll();
    expect(again.baby?.name).toBe('Lucía');
    expect(again.memories[0].text).toBe('Primer paseo');
  });
  it('rechaza archivos que no son de agugu', () => {
    expect(validateBackup({ foo: 1 })).toBe(false);
  });
});
