import { describe, expect, it } from 'vitest';
import { ageLabel, chapterLabel, diffYMD } from './age';

describe('diffYMD', () => {
  it('calcula meses y días', () => {
    expect(diffYMD('2026-01-15', '2026-04-20')).toEqual({ years: 0, months: 3, days: 5 });
  });
  it('maneja final de mes', () => {
    expect(diffYMD('2026-01-31', '2026-03-01')).toEqual({ years: 0, months: 1, days: 1 });
  });
  it('maneja años', () => {
    expect(diffYMD('2025-06-10', '2026-08-10')).toEqual({ years: 1, months: 2, days: 0 });
  });
});

describe('ageLabel', () => {
  it('día de nacimiento', () => expect(ageLabel('2026-05-01', '2026-05-01')).toBe('el día que nació'));
  it('días', () => expect(ageLabel('2026-05-01', '2026-05-04')).toBe('3 días'));
  it('semanas', () => expect(ageLabel('2026-05-01', '2026-05-22')).toBe('3 semanas'));
  it('meses y días', () => expect(ageLabel('2026-01-15', '2026-04-20')).toBe('3 meses y 5 días'));
  it('un mes exacto', () => expect(ageLabel('2026-01-15', '2026-02-15')).toBe('1 mes'));
  it('años', () => expect(ageLabel('2025-01-15', '2026-03-15')).toBe('1 año y 2 meses'));
  it('antes de nacer', () => expect(ageLabel('2026-05-01', '2026-03-01')).toBe('faltaban 8 semanas para nacer'));
});

describe('chapterLabel', () => {
  it('agrupa por mes', () => {
    expect(chapterLabel('2026-01-15', '2026-01-20')).toBe('Primer mes');
    expect(chapterLabel('2026-01-15', '2026-04-20')).toBe('Mes 4');
    expect(chapterLabel('2025-01-15', '2026-01-20')).toBe('Primer cumpleaños');
    expect(chapterLabel('2026-01-15', '2025-12-01')).toBe('Antes de nacer');
  });
});
