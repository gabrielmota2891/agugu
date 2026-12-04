import { useState } from 'react';
import { compressImage } from '../image';

export default function PhotoPicker({ onAdd, multiple = true, label = '📷 Añadir fotos' }: { onAdd: (urls: string[]) => void; multiple?: boolean; label?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="btn secondary">
      {busy ? 'Procesando…' : label}
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (!files.length) return;
          setBusy(true);
          try {
            onAdd(await Promise.all(files.map((f) => compressImage(f))));
          } catch {
            alert('No se pudo leer alguna foto.');
          } finally {
            setBusy(false);
          }
        }}
      />
    </label>
  );
}
