/**
 * Detecta si la app corre dentro de Claude (artefacto) y da acceso a sus capacidades:
 * base de datos en la nube, almacén de fotos y descargas. Fuera de Claude todo es null.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Use = (name: string) => Promise<any>;
const claude: { use: Use } | undefined = (globalThis as any).claude;

export const inClaude = !!claude && typeof claude.use === 'function';

const cache = new Map<string, Promise<any>>();
export function capability<T = any>(name: string): Promise<T | null> {
  if (!inClaude) return Promise.resolve(null);
  if (!cache.has(name)) cache.set(name, claude!.use(name).catch(() => null));
  return cache.get(name)!;
}
