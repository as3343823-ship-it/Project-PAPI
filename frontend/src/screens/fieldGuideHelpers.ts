/**
 * Helpers do guia de campo, extraídos de screens.tsx para reutilização nas
 * telas reconstruídas com o sistema de design de referência.
 */
import type { Bird } from '../services/birdCatalog';

type FieldGuideNoteKey =
  | 'identification'
  | 'similarities'
  | 'habits'
  | 'voice'
  | 'diet'
  | 'reproduction'
  | 'status'
  | 'notes';

const FIELD_GUIDE_LABELS: Record<string, FieldGuideNoteKey | 'englishName'> = {
  identificacao: 'identification',
  'especies semelhantes': 'similarities',
  habitos: 'habits',
  voz: 'voice',
  dieta: 'diet',
  alimentacao: 'diet',
  reproducao: 'reproduction',
  'estatuto no guia': 'status',
  estatuto: 'status',
  notas: 'notes',
  'nome ingles': 'englishName',
};

type FieldGuide = {
  identification?: string;
  similarities?: string;
  habits?: string;
  voice?: string;
  diet?: string;
  reproduction?: string;
  status?: string;
  notes?: string;
  paragraphs: string[];
};

export function parseFieldGuide(notes?: string, separateDietNotes?: string): FieldGuide {
  const fields: Partial<Record<FieldGuideNoteKey, string[]>> = {};
  const additional: string[] = [];
  const paragraphs = (notes ?? '').split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

  for (const paragraph of paragraphs) {
    const match = paragraph.match(/^([^:]{2,50}):\s*([\s\S]*)$/);
    if (!match) {
      additional.push(paragraph.replace(/\s*\n\s*/g, ' '));
      continue;
    }

    const normalizedLabel = match[1]
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    const key = FIELD_GUIDE_LABELS[normalizedLabel];
    const value = match[2].replace(/\s*\n\s*/g, ' ').trim();
    if (!value || key === 'englishName') continue;
    if (!key) {
      additional.push(value);
      continue;
    }
    fields[key] ??= [];
    fields[key]?.push(value);
  }

  if (separateDietNotes?.trim() && !fields.diet?.length) {
    fields.diet = [separateDietNotes.trim()];
  }

  const textFor = (key: FieldGuideNoteKey) => fields[key]?.join(' ').trim() || undefined;

  return {
    identification: textFor('identification'),
    similarities: textFor('similarities'),
    habits: textFor('habits'),
    voice: textFor('voice'),
    diet: textFor('diet'),
    reproduction: textFor('reproduction'),
    status: textFor('status'),
    notes: textFor('notes'),
    paragraphs: additional,
  };
}

export function capitalizeFirstLetter(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function birdPhotoCredit(bird: Bird): string | undefined {
  return bird.imageCredit;
}
