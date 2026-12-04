import { capability, inClaude } from './platform';

/** Reduce una foto a un tamaño razonable (máx. 1600px, JPEG) para no llenar el móvil. */
export async function compressImage(file: File, max = 1600, quality = 0.85): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Carga una imagen (data: o /_blob/) y la devuelve como JPEG con sus medidas. */
export function loadImage(src: string, max = 1400): Promise<{ data: string; w: number; h: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s);
      c.height = Math.round(img.naturalHeight * s);
      const g = c.getContext('2d')!;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      try {
        resolve({ data: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Guarda un archivo. Dentro de Claude usa su capacidad de descargas; fuera, un enlace normal.
 * Devuelve true si se guardó, false si la persona canceló o no se pudo.
 */
export async function download(filename: string, data: string | Blob, type = 'application/json'): Promise<boolean> {
  if (inClaude) {
    const d = await capability('downloads');
    if (!d) return false;
    try {
      await d.save({ filename, data });
      return true;
    } catch {
      return false;
    }
  }
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bebe';
