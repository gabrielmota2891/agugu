/**
 * Almacenamiento. Dos motores con la misma interfaz:
 *  - IndexedDB: en la app instalada (PWA). Los datos se quedan en el dispositivo.
 *  - Claude: cuando se abre como artefacto. Datos en la base de datos del artefacto y fotos como archivos.
 */
import type { Backup, Baby, Growth, Memory, Milestone } from './types';
import { capability, inClaude } from './platform';

const STORES = ['baby', 'memories', 'milestones', 'growth'] as const;
export type Store = (typeof STORES)[number];
type Rec = { id: string } & Record<string, unknown>;

interface Engine {
  name: 'local' | 'claude';
  getAll(s: Store): Promise<Rec[]>;
  put(s: Store, v: Rec): Promise<void>;
  del(s: Store, id: string): Promise<void>;
  subscribe?(onChange: () => void): () => void;
}

/* ---------- IndexedDB ---------- */
function idbEngine(): Engine {
  let dbp: Promise<IDBDatabase> | null = null;
  const open = () =>
    (dbp ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('agugu', 1);
      req.onupgradeneeded = () => {
        for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  const wrap = <T>(r: IDBRequest<T>) => new Promise<T>((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const os = async (s: Store, m: IDBTransactionMode) => (await open()).transaction(s, m).objectStore(s);
  return {
    name: 'local',
    getAll: async (s) => (await wrap((await os(s, 'readonly')).getAll())) as Rec[],
    put: async (s, v) => { await wrap((await os(s, 'readwrite')).put(v)); },
    del: async (s, id) => { await wrap((await os(s, 'readwrite')).delete(id)); },
  };
}

/* ---------- Claude (artefacto) ---------- */
function withTimeout<T>(p: Promise<T>, ms = 15000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}

async function dataUrlToBlob(u: string): Promise<Blob> {
  return (await fetch(u)).blob();
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function claudeEngine(cdb: any, assets: any): Engine {
  // La ficha del bebé vive en album/baby; el resto, una colección por tipo.
  const ref = (s: Store, id: string) => (s === 'baby' ? cdb.doc('album/baby') : cdb.collection(s).doc(id));

  /** Sube a la nube las fotos que aún sean data: URLs y deja solo la ruta del archivo. */
  async function upload(u: unknown): Promise<unknown> {
    if (typeof u !== 'string' || !u.startsWith('data:')) return u;
    if (!assets) throw new Error('no-assets');
    const r = await assets.upload(await dataUrlToBlob(u));
    return '/_blob/' + r.id;
  }
  async function prepare(v: Rec): Promise<Rec> {
    const out: Rec = JSON.parse(JSON.stringify(v));
    if (Array.isArray(out.photos)) out.photos = await Promise.all((out.photos as unknown[]).map(upload));
    if (out.photo) out.photo = await upload(out.photo);
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    return out;
  }

  return {
    name: 'claude',
    async getAll(s) {
      if (s === 'baby') {
        const snap = await withTimeout(cdb.doc('album/baby').get()) as any;
        return snap.exists ? [{ ...snap.data(), id: 'baby' }] : [];
      }
      const q = await withTimeout(cdb.collection(s).limit(1000).get()) as any;
      return q.docs.map((d: any) => ({ ...d.data(), id: d.id }));
    },
    async put(s, v) {
      await ref(s, v.id).set(await prepare(v));
    },
    async del(s, id) {
      await ref(s, id).delete();
    },
    subscribe(onChange) {
      // Cambios hechos por otra persona (o en otro dispositivo) aparecen solos.
      let t: ReturnType<typeof setTimeout> | undefined;
      const ping = (snap: any) => {
        if (snap?.metadata?.hasPendingWrites) return;
        clearTimeout(t);
        t = setTimeout(onChange, 300);
      };
      const offs = [cdb.doc('album/baby').onSnapshot(ping, () => {}), ...(['memories', 'milestones', 'growth'] as const).map((c) => cdb.collection(c).limit(1000).onSnapshot(ping, () => {}))];
      return () => offs.forEach((o: () => void) => o());
    },
  };
}

/* ---------- Selección del motor ---------- */
let enginePromise: Promise<Engine> | null = null;
export function engine(): Promise<Engine> {
  return (enginePromise ??= (async () => {
    if (inClaude) {
      const cdb = await capability('db');
      if (cdb) return claudeEngine(cdb, await capability('assets'));
    }
    return idbEngine();
  })());
}

export const storageName = async () => (await engine()).name;
export const getAll = async <T>(s: Store): Promise<T[]> => (await (await engine()).getAll(s)) as T[];
export const put = async <T extends object>(s: Store, v: T) => (await engine()).put(s, v as unknown as Rec);
export const del = async (s: Store, id: string) => (await engine()).del(s, id);
export const clear = async (s: Store) => {
  const e = await engine();
  for (const r of await e.getAll(s)) await e.del(s, r.id);
};
export const subscribe = async (cb: () => void) => (await engine()).subscribe?.(cb) ?? (() => {});

export async function getBaby(): Promise<Baby | null> {
  return ((await getAll<Baby>('baby'))[0] as Baby | undefined) ?? null;
}

/** Convierte fotos guardadas en la nube (/_blob/...) a data: URLs para que la copia sea autónoma. */
async function inline(u: string | undefined): Promise<string | undefined> {
  if (!u || u.startsWith('data:')) return u;
  try {
    const b = await (await fetch(u)).blob();
    return await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(b); });
  } catch {
    return u;
  }
}

export async function exportAll(): Promise<Backup> {
  const baby = await getBaby();
  const memories = await getAll<Memory>('memories');
  const milestones = await getAll<Milestone>('milestones');
  return {
    app: 'agugu',
    version: 1,
    exportedAt: new Date().toISOString(),
    baby: baby && { ...baby, photo: await inline(baby.photo) },
    memories: await Promise.all(memories.map(async (m) => ({ ...m, photos: (await Promise.all(m.photos.map(inline))) as string[] }))),
    milestones: await Promise.all(milestones.map(async (m) => ({ ...m, photo: await inline(m.photo) }))),
    growth: await getAll<Growth>('growth'),
  };
}

export function validateBackup(data: unknown): data is Backup {
  const d = data as Backup;
  return !!d && d.app === 'agugu' && d.version === 1 && Array.isArray(d.memories) && Array.isArray(d.milestones) && Array.isArray(d.growth);
}

/** Importa una copia. Con merge=true combina (por id) en vez de reemplazar. */
export async function importAll(b: Backup, merge = false, onProgress?: (done: number, total: number) => void) {
  if (!merge) for (const s of STORES) await clear(s);
  const jobs: [Store, object][] = [
    ...(b.baby ? [['baby', b.baby] as [Store, object]] : []),
    ...b.memories.map((m) => ['memories', m] as [Store, object]),
    ...b.milestones.map((m) => ['milestones', m] as [Store, object]),
    ...b.growth.map((g) => ['growth', g] as [Store, object]),
  ];
  let i = 0;
  for (const [s, v] of jobs) {
    await put(s, v);
    onProgress?.(++i, jobs.length);
  }
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
