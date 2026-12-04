import type { Data } from '../App';
import { ageLabel, chapterKey, chapterLabel, formatDate } from '../age';
import type { Memory, Milestone } from '../types';

type Entry = { kind: 'memory'; date: string; m: Memory } | { kind: 'milestone'; date: string; m: Milestone };

/** Libro listo para imprimir o guardar como PDF desde el navegador. Gratis y sin límite de páginas. */
export default function Book({ data }: { data: Data }) {
  const birth = data.baby.birthDate;
  const entries: Entry[] = [
    ...data.memories.map((m) => ({ kind: 'memory' as const, date: m.date, m })),
    ...data.milestones.filter((m) => m.date).map((m) => ({ kind: 'milestone' as const, date: m.date!, m })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const chapters = new Map<number, { label: string; items: Entry[] }>();
  for (const e of entries) {
    const k = chapterKey(birth, e.date);
    if (!chapters.has(k)) chapters.set(k, { label: chapterLabel(birth, e.date), items: [] });
    chapters.get(k)!.items.push(e);
  }

  return (
    <section className="book">
      <div className="no-print card">
        <p>Tu álbum como libro. Pulsa el botón y elige <strong>«Guardar como PDF»</strong> para tenerlo en un archivo, o imprímelo directamente. Sin pagar nada.</p>
        <button className="btn" onClick={() => window.print()} disabled={!entries.length}>🖨️ Imprimir / Guardar PDF</button>
      </div>

      <div className="page cover">
        {data.baby.photo && <img src={data.baby.photo} alt="" />}
        <h1>{data.baby.name}</h1>
        <p>Nació el {formatDate(birth)}</p>
      </div>

      {[...chapters.values()].map((c) => (
        <div key={c.label} className="page">
          <h2 className="chapter-title">{c.label}</h2>
          {c.items.map((e) =>
            e.kind === 'memory' ? (
              <div key={e.m.id} className="book-entry">
                <p className="meta">{formatDate(e.date)} · {ageLabel(birth, e.date)}{e.m.author && ` · ${e.m.author}`}</p>
                {e.m.title && <h3>{e.m.title}</h3>}
                {e.m.photos.length > 0 && <div className="book-photos">{e.m.photos.map((p, i) => <img key={i} src={p} alt="" />)}</div>}
                {e.m.text && <p className="text">{e.m.text}</p>}
              </div>
            ) : (
              <div key={e.m.id} className="book-entry milestone">
                <p className="meta">{formatDate(e.date)} · {ageLabel(birth, e.date)}</p>
                <h3>{e.m.emoji} {e.m.label}</h3>
                {e.m.photo && <div className="book-photos"><img src={e.m.photo} alt="" /></div>}
                {e.m.note && <p className="text">{e.m.note}</p>}
              </div>
            )
          )}
        </div>
      ))}
    </section>
  );
}
