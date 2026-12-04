import type { Milestone } from './types';

/** Hitos predefinidos. Orientativos: cada bebé tiene su ritmo. */
export const DEFAULT_MILESTONES: Omit<Milestone, 'date' | 'note' | 'photo'>[] = [
  { id: 'eco', label: 'Primera ecografía', emoji: '🩻' },
  { id: 'nacimiento', label: 'Nacimiento', emoji: '👶' },
  { id: 'casa', label: 'Llegada a casa', emoji: '🏠' },
  { id: 'banio', label: 'Primer baño', emoji: '🛁' },
  { id: 'sonrisa', label: 'Primera sonrisa', emoji: '😊' },
  { id: 'carcajada', label: 'Primera carcajada', emoji: '😆' },
  { id: 'cabeza', label: 'Sostiene la cabeza', emoji: '💪' },
  { id: 'voltea', label: 'Se da la vuelta', emoji: '🔄' },
  { id: 'noche', label: 'Primera noche durmiendo seguido', emoji: '🌙' },
  { id: 'papilla', label: 'Primera papilla', emoji: '🥄' },
  { id: 'sentado', label: 'Se sienta solo', emoji: '🪑' },
  { id: 'diente', label: 'Primer diente', emoji: '🦷' },
  { id: 'gatea', label: 'Gatea', emoji: '🐛' },
  { id: 'depie', label: 'Se pone de pie', emoji: '🧍' },
  { id: 'palabra', label: 'Primera palabra', emoji: '🗣️' },
  { id: 'adios', label: 'Dice adiós con la mano', emoji: '👋' },
  { id: 'pasos', label: 'Primeros pasos', emoji: '👣' },
  { id: 'viaje', label: 'Primer viaje', emoji: '✈️' },
  { id: 'cumple1', label: 'Primer cumpleaños', emoji: '🎂' },
  { id: 'pelo', label: 'Primer corte de pelo', emoji: '✂️' },
  { id: 'cole', label: 'Primer día de guardería', emoji: '🎒' },
];
