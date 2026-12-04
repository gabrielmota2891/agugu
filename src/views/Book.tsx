import { useState } from 'react';
import type { Data } from '../App';
import { ageLabel, chapterKey, chapterLabel, formatDate, today } from '../age';
import type { Memory, Milestone } from '../types';
import { buildBookPdf } from '../pdf';
import { download, slug } from '../image';
import { notify } from '../dialogs';

type Entry = { kind: 'memory'; date: string; m: Memory } | { kind: 'milestone'; date: string; m: Milestone };

/** El álbum como libro: vista previa en pantalla y PDF descargable. Gratis y sin límite de páginas. */
export default function Book({ data }: { data: Data }) {
  const [progress, setProgress] = useState<number | null>(null);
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

  async function makePdf() {
    setProgress(0);
    try {
      const blob = await buildBookPdf(data, setProgress);
      const ok = await download(`libro-${slug(data.baby.name)}-${today()}.pdf`, blob, 'application/pdf');
      if (ok) notify('Libro en PDF guardado.');
    } catch {
      notify('No se pudo crear el PDF. Vuelve a intentarlo.');
    } finally {
      setProgress(null);
    }
  }

  return (
    <section className="book">
      <div className="no-print card">
        <p>Tu álbum convertido en libro. Descárgalo en <strong>PDF</strong> para guardarlo, enviarlo a la familia o llevarlo a imprimir. Sin pagar nada y sin límite de páginas.</p>
        <button className="btn" onClick={makePdf} disabled={!entries.length || progress !== null}>
          {progress === null ? '📄 Descargar libro en PDF' : `Creando libro… ${Math.round(progress * 100)}%`}
        </button>
        {!entries.length && <p className="muted small">Añade algún recuerdo o hito para crear el libro.</p>}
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
