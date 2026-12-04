import { useState } from 'react';
import type { Data } from '../App';
import type { Milestone } from '../types';
import * as db from '../db';
import { DEFAULT_MILESTONES } from '../milestones';
import { ageLabel, formatDate, today } from '../age';
import PhotoPicker from './PhotoPicker';
import { ask } from '../dialogs';

export default function Milestones({ data, reload }: { data: Data; reload: () => void }) {
  const [editing, setEditing] = useState<Milestone | null>(null);
  const saved = new Map(data.milestones.map((m) => [m.id, m]));
  const all: Milestone[] = [
    ...DEFAULT_MILESTONES.map((d) => saved.get(d.id) ?? { ...d }),
    ...data.milestones.filter((m) => m.id.startsWith('custom-')),
  ];
  const done = all.filter((m) => m.date).sort((a, b) => a.date!.localeCompare(b.date!));
  const pending = all.filter((m) => !m.date);

  return (
    <section>
      <p className="muted">Cada bebé tiene su ritmo: esta lista es solo para recordar, no para comparar.</p>
      <div className="toolbar">
        <button className="btn secondary" onClick={() => setEditing({ id: `custom-${db.uid()}`, label: '', emoji: '✨', date: today() })}>＋ Hito propio</button>
      </div>

      {done.length > 0 && <h2>Conseguidos ({done.length})</h2>}
      <ul className="milestones">
        {done.map((m) => (
          <li key={m.id} className="card done" onClick={() => setEditing(m)}>
            <span className="emoji">{m.emoji}</span>
            <div>
              <strong>{m.label}</strong>
              <p className="meta">{formatDate(m.date!)} · {ageLabel(data.baby.birthDate, m.date!)}</p>
              {m.note && <p className="text">{m.note}</p>}
            </div>
            {m.photo && <img src={m.photo} alt="" />}
          </li>
        ))}
      </ul>

      <h2>Por llegar</h2>
      <ul className="milestones">
        {pending.map((m) => (
          <li key={m.id} className="card" onClick={() => setEditing({ ...m, date: today() })}>
            <span className="emoji dim">{m.emoji}</span>
            <strong>{m.label}</strong>
            <span className="muted small">Marcar</span>
          </li>
        ))}
      </ul>

      {editing && (
        <div className="modal" role="dialog" aria-modal="true">
          <form
            className="sheet"
            onSubmit={async (e) => {
              e.preventDefault();
              await db.put('milestones', { ...editing, label: editing.label.trim() });
              setEditing(null);
              reload();
            }}
          >
            <div className="sheet-head">
              <button type="button" className="link" onClick={() => setEditing(null)}>Cancelar</button>
              <strong>{editing.emoji} {editing.label || 'Nuevo hito'}</strong>
              <button className="link strong" type="submit" disabled={!editing.label.trim()}>Guardar</button>
            </div>
            {editing.id.startsWith('custom-') && (
              <div className="row">
                <label style={{ width: 80 }}>
                  Emoji
                  <input value={editing.emoji} maxLength={4} onChange={(e) => setEditing({ ...editing, emoji: e.target.value })} />
                </label>
                <label style={{ flex: 1 }}>
                  Nombre
                  <input required value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} placeholder="Primera vez en la playa" />
                </label>
              </div>
            )}
            <label>
              Fecha
              <input type="date" required value={editing.date ?? ''} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
            </label>
            <label>
              Nota
              <textarea rows={3} value={editing.note ?? ''} onChange={(e) => setEditing({ ...editing, note: e.target.value })} placeholder="¿Cómo fue?" />
            </label>
            {editing.photo && <img className="preview" src={editing.photo} alt="" />}
            <PhotoPicker multiple={false} label={editing.photo ? 'Cambiar foto' : '📷 Añadir foto'} onAdd={([p]) => setEditing({ ...editing, photo: p })} />
            {saved.has(editing.id) && (
              <button
                type="button"
                className="btn danger"
                onClick={async () => {
                  if (!(await ask('¿Quitar este hito?', { ok: 'Quitar', danger: true }))) return;
                  await db.del('milestones', editing.id);
                  setEditing(null);
                  reload();
                }}
              >
                Quitar hito
              </button>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
