/** Genera el libro del bebé en PDF (A4) dentro del navegador. */
import type { Data } from './App';
import type { Memory, Milestone } from './types';
import { ageLabel, chapterKey, chapterLabel, formatDate } from './age';
import { loadImage } from './image';

type Entry = { kind: 'memory'; date: string; m: Memory } | { kind: 'milestone'; date: string; m: Milestone };

const ACCENT: [number, number, number] = [233, 120, 94];
const INK: [number, number, number] = [59, 42, 36];
const MUTED: [number, number, number] = [138, 119, 109];

// Las fuentes estándar de PDF no tienen emojis: los quitamos del texto.
const clean = (s: string) => s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
const cleanBlock = (s: string) => s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '');

export async function buildBookPdf(data: Data, onProgress?: (p: number) => void): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, H = 297, M = 18, CW = W - M * 2;
  const birth = data.baby.birthDate;
  let y = M;

  const entries: Entry[] = [
    ...data.memories.map((m) => ({ kind: 'memory' as const, date: m.date, m })),
    ...data.milestones.filter((m) => m.date).map((m) => ({ kind: 'milestone' as const, date: m.date!, m })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const ensure = (h: number) => {
    if (y + h > H - M) {
      doc.addPage();
      y = M;
    }
  };
  const text = (s: string, size: number, color: [number, number, number], style: 'normal' | 'bold' = 'normal', gap = 1.5) => {
    doc.setFont('helvetica', style).setFontSize(size).setTextColor(...color);
    const lines = doc.splitTextToSize(s, CW) as string[];
    const lh = size * 0.42;
    for (const l of lines) {
      ensure(lh);
      doc.text(l, M, y + lh * 0.8);
      y += lh;
    }
    y += gap;
  };
  const photos = async (srcs: string[]) => {
    const imgs = (await Promise.all(srcs.map((s) => loadImage(s)))).filter(Boolean) as { data: string; w: number; h: number }[];
    // Fotos en filas de hasta 2, altura máxima 90mm.
    for (let i = 0; i < imgs.length; i += 2) {
      const row = imgs.slice(i, i + 2);
      const gap = 4;
      const colW = row.length === 1 ? CW : (CW - gap) / 2;
      const sizes = row.map((im) => {
        let w = colW, h = (im.h / im.w) * w;
        if (h > 90) { h = 90; w = (im.w / im.h) * h; }
        return { w, h };
      });
      const rowH = Math.max(...sizes.map((s) => s.h));
      ensure(rowH + 3);
      row.forEach((im, j) => {
        const x = M + j * (colW + gap) + (colW - sizes[j].w) / 2;
        doc.addImage(im.data, 'JPEG', x, y, sizes[j].w, sizes[j].h);
      });
      y += rowH + 3;
    }
  };

  // Portada
  doc.setFillColor(246, 239, 230).rect(0, 0, W, H, 'F');
  let cy = 80;
  if (data.baby.photo) {
    const im = await loadImage(data.baby.photo, 900);
    if (im) {
      const s = 90, h = (im.h / im.w) * s;
      const hh = Math.min(h, 110), ww = (im.w / im.h) * hh;
      doc.addImage(im.data, 'JPEG', (W - ww) / 2, 50, ww, hh);
      cy = 50 + hh + 20;
    }
  }
  doc.setFont('helvetica', 'bold').setFontSize(34).setTextColor(...INK);
  doc.text(clean(data.baby.name), W / 2, cy, { align: 'center' });
  doc.setFont('helvetica', 'normal').setFontSize(13).setTextColor(...MUTED);
  doc.text(`Nació el ${formatDate(birth)}`, W / 2, cy + 10, { align: 'center' });
  doc.setFontSize(9).text('Hecho con agugu', W / 2, H - 15, { align: 'center' });

  let chapter: number | null = null;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const k = chapterKey(birth, e.date);
    if (k !== chapter) {
      chapter = k;
      doc.addPage();
      y = M;
      text(chapterLabel(birth, e.date), 22, ACCENT, 'bold', 1);
      doc.setDrawColor(234, 217, 200).setLineWidth(0.6).line(M, y, W - M, y);
      y += 6;
    } else {
      y += 4;
      ensure(20);
    }
    const meta = `${formatDate(e.date)} · ${ageLabel(birth, e.date)}${e.kind === 'memory' && e.m.author ? ` · ${e.m.author}` : ''}`;
    text(clean(meta), 9, MUTED, 'normal', 1);
    if (e.kind === 'memory') {
      if (e.m.title) text(clean(e.m.title), 14, INK, 'bold');
      if (e.m.photos.length) await photos(e.m.photos);
      if (e.m.text) text(cleanBlock(e.m.text), 11, INK, 'normal', 2);
    } else {
      text(`* ${clean(e.m.label)}`, 14, ACCENT, 'bold');
      if (e.m.photo) await photos([e.m.photo]);
      if (e.m.note) text(cleanBlock(e.m.note), 11, INK, 'normal', 2);
    }
    onProgress?.((i + 1) / entries.length);
  }

  // Números de página
  const n = doc.getNumberOfPages();
  for (let p = 2; p <= n; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...MUTED);
    doc.text(`${clean(data.baby.name)} · ${p - 1}`, W / 2, H - 8, { align: 'center' });
  }
  return doc.output('blob');
}
