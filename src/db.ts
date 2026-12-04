/** Almacenamiento local (IndexedDB). Los datos nunca salen del dispositivo salvo que el usuario exporte. */
import type { Backup, Baby, Growth, Memory, Milestone } from './types';

const DB_NAME = 'agugu';
const STORES = ['baby', 'memories', 'milestones', 'growth'] as const;
type Store = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(store: Store, mode: IDBTransactionMode) {
  return (await open()).transaction(store, mode).objectStore(store);
}

export const getAll = async <T>(s: Store): Promise<T[]> => wrap((await tx(s, 'readonly')).getAll()) as Promise<T[]>;
export const put = async <T>(s: Store, v: T) => wrap((await tx(s, 'readwrite')).put(v));
export const del = async (s: Store, id: string) => wrap((await tx(s, 'readwrite')).delete(id));
export const clear = async (s: Store) => wrap((await tx(s, 'readwrite')).clear());

export async function getBaby(): Promise<Baby | null> {
  return ((await wrap((await tx('baby', 'readonly')).get('baby'))) as Baby | undefined) ?? null;
}

export async function exportAll(): Promise<Backup> {
  return {
    app: 'agugu',
    version: 1,
    exportedAt: new Date().toISOString(),
    baby: await getBaby(),
    memories: await getAll<Memory>('memories'),
    milestones: await getAll<Milestone>('milestones'),
    growth: await getAll<Growth>('growth'),
  };
}

export function validateBackup(data: unknown): data is Backup {
  const d = data as Backup;
  return !!d && d.app === 'agugu' && d.version === 1 && Array.isArray(d.memories) && Array.isArray(d.milestones) && Array.isArray(d.growth);
}

/** Importa una copia. Con merge=true combina (por id) en vez de reemplazar. */
export async function importAll(b: Backup, merge = false) {
  if (!merge) for (const s of STORES) await clear(s);
  if (b.baby) await put('baby', b.baby);
  for (const m of b.memories) await put('memories', m);
  for (const m of b.milestones) await put('milestones', m);
  for (const g of b.growth) await put('growth', g);
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
