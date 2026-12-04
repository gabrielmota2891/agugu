import { useEffect, useMemo, useState } from 'react';
import * as db from '../db';
import type { Baby, Memory } from '../types';
import { ageLabel, diffYMD, parseDate, today } from '../age';
import PhotoPicker from './PhotoPicker';
import { ask, notify } from '../dialogs';

const DRAFT_KEY = 'agugu-draft';
const AUTHOR_KEY = 'agugu-author';

/** Ideas para escribir según la edad. Se elige una al azar para no repetir siempre la misma. */
function promptsFor(baby: Baby, date: string): string[] {
  if (parseDate(date) < parseDate(baby.birthDate))
    return ['¿Cómo te sentiste al saber que venía?', '¿Qué antojos tienes?', '¿Qué nombres pensasteis?', '¿Cómo preparáis su habitación?'];
  const { years, months } = diffYMD(baby.birthDate, date);
  const m = years * 12 + months;
  if (m < 3) return ['¿Cómo duerme estos días?', '¿A quién se parece?', '¿Qué te ha sorprendido hoy?', '¿Quién vino a conocerle?', '¿Cómo te sientes tú?'];
  if (m < 12) return ['¿Qué le hace reír?', '¿Qué ha probado de comer?', '¿Qué juguete prefiere?', '¿Qué sonidos hace?', '¿Qué hicisteis hoy juntos?'];
  return ['¿Qué palabras nuevas dice?', '¿Cuál es su juego favorito?', '¿Qué travesura hizo?', '¿Qué canción le encanta?', '¿Qué le dirías dentro de 20 años?'];
}

export default function MemoryEditor({ memory, baby, onClose, onSaved }: { memory: Memory | null; baby: Baby; onClose: () => void; onSaved: () => void }) {
  // Para recuerdos nuevos, se recupera el borrador si lo hay (no se pierde lo escrito si se cierra la app).
  const initial: Memory = useMemo(() => {
    if (memory) return memory;
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
      if (d) return d;
    } catch {}
    return { id: db.uid(), date: today(), title: '', text: '', photos: [], author: localStorage.getItem(AUTHOR_KEY) ?? '', createdAt: Date.now() };
  }, [memory]);
  const [m, setM] = useState<Memory>(initial);
  const [saving, setSaving] = useState(false);
  const prompt = useMemo(() => {
    const list = promptsFor(baby, m.date);
    return list[Math.floor(Math.random() * list.length)];
  }, [baby, m.date]);

  useEffect(() => {
    if (memory) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(m));
    } catch {
      // Si las fotos no caben en localStorage, al menos guardamos el texto.
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...m, photos: [] }));
      } catch {}
    }
  }, [m, memory]);

  const set = (patch: Partial<Memory>) => setM((prev) => ({ ...prev, ...patch }));
  const empty = !m.title.trim() && !m.text.trim() && m.photos.length === 0;

  async function save() {
    setSaving(true);
    try {
      await db.put('memories', { ...m, title: m.title.trim(), text: m.text.trim(), author: m.author?.trim() || undefined });
    } catch {
      setSaving(false);
      notify('No se pudo guardar. Revisa la conexión y vuelve a intentarlo.');
      return;
    }
    if (m.author) localStorage.setItem(AUTHOR_KEY, m.author.trim());
    if (!memory) localStorage.removeItem(DRAFT_KEY);
    onSaved();
  }

  async function remove() {
    if (!memory || !(await ask('¿Borrar este recuerdo? No se puede deshacer.', { ok: 'Borrar', danger: true }))) return;
    await db.del('memories', memory.id);
    onSaved();
  }

  async function discard() {
    if (!memory) {
      if (!empty && !(await ask('¿Descartar este borrador?', { ok: 'Descartar', danger: true }))) return;
      localStorage.removeItem(DRAFT_KEY);
    }
    onClose();
  }

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="sheet">
        <div className="sheet-head">
          <button className="link" onClick={memory ? onClose : discard}>{memory ? 'Cerrar' : 'Descartar'}</button>
          <strong>{memory ? 'Editar recuerdo' : 'Nuevo recuerdo'}</strong>
          <button className="link strong" disabled={empty || saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button>
        </div>
        {!memory && <p className="muted small">Se guarda un borrador automáticamente.</p>}

        <label>
          Fecha <span className="muted">· {ageLabel(baby.birthDate, m.date)}</span>
          <input type="date" value={m.date} onChange={(e) => e.target.value && set({ date: e.target.value })} />
        </label>

        <div className="photo-grid">
          {m.photos.map((p, i) => (
            <div key={i} className="thumb">
              <img src={p} alt="" />
              <button aria-label="Quitar foto" onClick={() => set({ photos: m.photos.filter((_, j) => j !== i) })}>✕</button>
            </div>
          ))}
        </div>
        <PhotoPicker onAdd={(urls) => set({ photos: [...m.photos, ...urls] })} />

        <label>
          Título (opcional)
          <input value={m.title} onChange={(e) => set({ title: e.target.value })} placeholder="Primer paseo por el parque" />
        </label>
        <label>
          ¿Qué pasó?
          <textarea rows={5} value={m.text} onChange={(e) => set({ text: e.target.value })} placeholder={`Idea: ${prompt}`} />
        </label>
        <label>
          Escrito por
          <input value={m.author ?? ''} onChange={(e) => set({ author: e.target.value })} placeholder="Mamá, papá, abuela…" />
        </label>

        {memory && (
          <button className="btn danger" onClick={remove}>Borrar recuerdo</button>
        )}
      </div>
    </div>
  );
}
