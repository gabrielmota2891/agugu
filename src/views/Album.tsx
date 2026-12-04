import { useMemo, useState } from 'react';
import type { Data } from '../App';
import type { Memory } from '../types';
import { ageLabel, chapterKey, chapterLabel, formatDate } from '../age';
import MemoryEditor from './MemoryEditor';

export default function Album({ data, reload }: { data: Data; reload: () => void }) {
  const [editing, setEditing] = useState<Memory | 'new' | null>(null);
  const [query, setQuery] = useState('');
  const birth = data.baby.birthDate;

  const chapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = data.memories
      .filter((m) => !q || `${m.title} ${m.text} ${m.author ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
    const groups = new Map<number, { label: string; items: Memory[] }>();
    for (const m of list) {
      const k = chapterKey(birth, m.date);
      if (!groups.has(k)) groups.set(k, { label: chapterLabel(birth, m.date), items: [] });
      groups.get(k)!.items.push(m);
    }
    return [...groups.values()];
  }, [data.memories, birth, query]);

  return (
    <section>
      <div className="toolbar">
        <button className="btn" onClick={() => setEditing('new')}>＋ Nuevo recuerdo</button>
        {data.memories.length > 3 && <input className="search" placeholder="Buscar…" value={query} onChange={(e) => setQuery(e.target.value)} />}
      </div>

      {data.memories.length === 0 && (
        <div className="empty card">
          <p>Todavía no hay recuerdos.</p>
          <p className="muted">Empieza por algo pequeño: una foto de hoy y una frase. No hace falta escribir mucho.</p>
        </div>
      )}

      {chapters.map((c) => (
        <div key={c.label} className="chapter">
          <h2>{c.label}</h2>
          {c.items.map((m) => (
            <article key={m.id} className="memory card" onClick={() => setEditing(m)}>
              {m.photos.length > 0 && (
                <div className={`photos n${Math.min(m.photos.length, 3)}`}>
                  {m.photos.slice(0, 3).map((p, i) => (
                    <img key={i} src={p} alt="" loading="lazy" />
                  ))}
                  {m.photos.length > 3 && <span className="more">+{m.photos.length - 3}</span>}
                </div>
              )}
              <div className="body">
                <p className="meta">
                  {formatDate(m.date)} · {ageLabel(birth, m.date)}
                  {m.author && ` · ${m.author}`}
                </p>
                {m.title && <h3>{m.title}</h3>}
                {m.text && <p className="text">{m.text}</p>}
              </div>
            </article>
          ))}
        </div>
      ))}

      {editing && (
        <MemoryEditor
          memory={editing === 'new' ? null : editing}
          baby={data.baby}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </section>
  );
}
