/** Utilidades de fechas: edad del bebé en español. */

export function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function today(): string {
  return toISODate(new Date());
}

/** Suma meses a una fecha, ajustando al último día si el mes es más corto (31 ene + 1 mes = 28 feb). */
function addMonths(d: Date, n: number): Date {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), last));
  return target;
}

/** Diferencia en años, meses y días completos entre dos fechas. */
export function diffYMD(from: string, to: string) {
  const a = parseDate(from);
  const b = parseDate(to);
  let total = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (addMonths(a, total) > b) total -= 1;
  const anchor = addMonths(a, total);
  const days = Math.round((b.getTime() - anchor.getTime()) / 864e5);
  return { years: Math.floor(total / 12), months: total % 12, days };
}

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;

/** "3 meses y 5 días", "1 año y 2 meses", "recién nacido", "antes de nacer". */
export function ageLabel(birth: string, at: string): string {
  if (parseDate(at) < parseDate(birth)) {
    const { years, months, days } = diffYMD(at, birth);
    const totalWeeks = Math.floor((parseDate(birth).getTime() - parseDate(at).getTime()) / (7 * 864e5));
    if (years === 0 && months < 10) return `faltaban ${plural(Math.max(totalWeeks, 0), 'semana', 'semanas')} para nacer`;
    return `antes de nacer (${years}a ${months}m ${days}d)`;
  }
  const { years, months, days } = diffYMD(birth, at);
  if (years === 0 && months === 0) {
    if (days === 0) return 'el día que nació';
    if (days < 14) return plural(days, 'día', 'días');
    const weeks = Math.floor(days / 7);
    return plural(weeks, 'semana', 'semanas');
  }
  if (years === 0) {
    return days ? `${plural(months, 'mes', 'meses')} y ${plural(days, 'día', 'días')}` : plural(months, 'mes', 'meses');
  }
  return months ? `${plural(years, 'año', 'años')} y ${plural(months, 'mes', 'meses')}` : plural(years, 'año', 'años');
}

/** Etiqueta del capítulo (para agrupar el álbum): "Mes 3", "Año 2"... */
export function chapterLabel(birth: string, at: string): string {
  if (parseDate(at) < parseDate(birth)) return 'Antes de nacer';
  const { years, months } = diffYMD(birth, at);
  if (years === 0 && months === 0) return 'Primer mes';
  if (years === 0) return `Mes ${months + 1}`;
  if (years === 1 && months === 0) return 'Primer cumpleaños';
  return `${plural(years, 'año', 'años')}`;
}

export function chapterKey(birth: string, at: string): number {
  if (parseDate(at) < parseDate(birth)) return -1;
  const { years, months } = diffYMD(birth, at);
  return years < 1 ? months : 12 + (years - 1) * 12;
}

export function formatDate(s: string): string {
  return parseDate(s).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
}
