import { useState } from 'react';
import type { Data } from '../App';
import type { Growth } from '../types';
import * as db from '../db';
import { ask } from '../dialogs';
import { ageLabel, formatDate, parseDate, today } from '../age';

const fmt = (n: number) => n.toLocaleString('es', { maximumFractionDigits: 2 });
const num = (s: string) => (s.trim() === '' ? undefined : Number(s.replace(',', '.')));

function Chart({ points, birth, unit, color }: { points: { date: string; v: number }[]; birth: string; unit: string; color: string }) {
  if (points.length < 2) return null;
  const W = 320, H = 140, P = 28;
  const x0 = parseDate(birth).getTime();
  const xs = points.map((p) => (parseDate(p.date).getTime() - x0) / 864e5);
  const ys = points.map((p) => p.v);
  const [xmin, xmax] = [Math.min(...xs), Math.max(...xs)];
  const [ymin, ymax] = [Math.min(...ys), Math.max(...ys)];
  const sx = (x: number) => P + ((x - xmin) / (xmax - xmin || 1)) * (W - P * 2);
  const sy = (y: number) => H - P + -((y - ymin) / (ymax - ymin || 1)) * (H - P * 2);
  const d = xs.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(ys[i]).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Evolución en ${unit}`}>
      <text x={4} y={sy(ymax) + 4} className="axis">{ymax}</text>
      <text x={4} y={sy(ymin) + 4} className="axis">{ymin}</text>
      <path d={d} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      {xs.map((x, i) => (
        <circle key={i} cx={sx(x)} cy={sy(ys[i])} r={3.5} fill={color} />
      ))}
      <text x={W - 4} y={H - 6} textAnchor="end" className="axis">{unit}</text>
    </svg>
  );
}

export default function GrowthView({ data, reload }: { data: Data; reload: () => void }) {
  const [form, setForm] = useState({ date: today(), w: '', h: '', head: '' });
  const rows = [...data.growth].sort((a, b) => a.date.localeCompare(b.date));
  const series = (k: keyof Growth) => rows.filter((r) => typeof r[k] === 'number').map((r) => ({ date: r.date, v: r[k] as number }));

  return (
    <section>
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault();
          const g: Growth = { id: db.uid(), date: form.date, weightKg: num(form.w), heightCm: num(form.h), headCm: num(form.head) };
          if (g.weightKg === undefined && g.heightCm === undefined && g.headCm === undefined) return;
          await db.put('growth', g);
          setForm({ date: today(), w: '', h: '', head: '' });
          reload();
        }}
      >
        <h2>Nueva medida</h2>
        <label>
          Fecha
          <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <div className="row">
          <label>Peso (kg)<input inputMode="decimal" value={form.w} onChange={(e) => setForm({ ...form, w: e.target.value })} placeholder="5,2" /></label>
          <label>Altura (cm)<input inputMode="decimal" value={form.h} onChange={(e) => setForm({ ...form, h: e.target.value })} placeholder="58" /></label>
          <label>Cabeza (cm)<input inputMode="decimal" value={form.head} onChange={(e) => setForm({ ...form, head: e.target.value })} placeholder="39" /></label>
        </div>
        <button className="btn" type="submit">Guardar medida</button>
      </form>

      {series('weightKg').length > 1 && <><h2>Peso</h2><Chart points={series('weightKg')} birth={data.baby.birthDate} unit="kg" color="#e9785e" /></>}
      {series('heightCm').length > 1 && <><h2>Altura</h2><Chart points={series('heightCm')} birth={data.baby.birthDate} unit="cm" color="#5e8fe9" /></>}

      {rows.length > 0 && (
        <table className="growth">
          <thead><tr><th>Fecha</th><th>Peso</th><th>Altura</th><th>Cabeza</th><th></th></tr></thead>
          <tbody>
            {rows.slice().reverse().map((r) => (
              <tr key={r.id}>
                <td>{formatDate(r.date)}<br /><span className="muted small">{ageLabel(data.baby.birthDate, r.date)}</span></td>
                <td>{r.weightKg != null ? `${fmt(r.weightKg)} kg` : '—'}</td>
                <td>{r.heightCm != null ? `${fmt(r.heightCm)} cm` : '—'}</td>
                <td>{r.headCm != null ? `${fmt(r.headCm)} cm` : '—'}</td>
                <td><button className="link" aria-label="Borrar medida" onClick={async () => { if (await ask('¿Borrar esta medida?', { ok: 'Borrar', danger: true })) { await db.del('growth', r.id); reload(); } }}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="muted small">Esto es un registro familiar, no un consejo médico. Consulta siempre con tu pediatra.</p>
    </section>
  );
}
