/**
 * Catálogo de aves. A fonte principal é a API FastAPI do Olondjila
 * (`GET /api/birds`). Os dados locais de demonstração são usados apenas como
 * estratégia de fallback de desenvolvimento quando a API não responde; eles
 * nunca substituem o catálogo real como fonte principal.
 */
import { API_BASE_URL } from './env';
import specialBirds from '../data/specialBirds.json';

export type BirdMedia = {
  kind: string;
  url: string;
  title?: string | null;
  credit?: string | null;
  license?: string | null;
  sourceUrl?: string | null;
  mimeType?: string | null;
  isPrimary?: boolean;
  sortOrder?: number;
};

export type Bird = {
  id: string;
  name: string;
  scientific: string;
  status: string;
  habitat: string;
  rarity?: string;
  conservationStatus?: string;
  image?: number | { uri: string };
  imageCredit?: string;
  imageLicense?: string;
  imageSourceUrl?: string;
  endemic?: boolean;
  index?: number;
  habitatNotes?: string;
  dietNotes?: string;
  distribution?: string;
  scientificSource?: string;
  orderName?: string;
  familyName?: string;
  /** URL direta do áudio (canto), quando disponível. */
  audioUrl?: string;
  /** Lista de media da espécie (imagens e áudios). */
  media?: BirdMedia[];
};

export type BirdListPage = {
  items: Bird[];
  page: number;
  page_size: number;
  total: number | null;
};

export type BirdListFilters = {
  q?: string;
  habitat?: string;
  rarity?: string;
  conservation_status?: string;
  endemic?: boolean;
};

type HttpError = Error & { statusCode?: number };

type LoadBirdsOptions = {
  page?: number;
  pageSize?: number;
  filters?: BirdListFilters;
  /** Sinal para abortar a requisição (timeout de fallback offline, por exemplo). */
  signal?: AbortSignal;
};

type FallbackBird = {
  id: string;
  name: string;
  scientific: string;
  status?: string;
  habitat?: string;
  rarity?: string;
  conservationStatus?: string;
  endemic?: boolean;
  habitatNotes?: string;
  distribution?: string;
  scientificSource?: string;
};

/**
 * Fallback local de desenvolvimento, gerado a partir da migração
 * `20261121000000_seed_special_birds.sql` (Mills 2018). A API continua a ser a
 * fonte principal; estes registos só aparecem quando o catálogo não responde.
 */
export const DEFAULT_BIRDS: Bird[] = (specialBirds as FallbackBird[]).map((bird) => ({
  id: bird.id,
  name: bird.name,
  scientific: bird.scientific,
  status: bird.conservationStatus || bird.rarity || bird.status || 'Informação não registada',
  habitat: bird.habitat || 'Hábitat não registado',
  rarity: bird.rarity || undefined,
  conservationStatus: bird.conservationStatus || undefined,
  endemic: bird.endemic,
  habitatNotes: bird.habitatNotes || undefined,
  distribution: bird.distribution || undefined,
  scientificSource: bird.scientificSource || undefined,
}));

interface ApiBird {
  id?: string;
  name?: string;
  common_name?: string;
  scientific_name?: string;
  habitat?: string;
  distribution?: string;
  description?: string;
  status?: string;
  conservation_status?: string;
  rarity?: string;
  endemic?: boolean;
  image_url?: string;
  image_credit?: string;
  image_license?: string;
  image_source_url?: string;
  scientific_source?: string;
  diet?: string;
  media?: ApiBirdMedia[];
  order_name?: string;
  family_name?: string;
  bird_media?: ApiBirdMedia[];
}

type ApiBirdMedia = {
  kind?: string;
  url?: string;
  title?: string | null;
  credit?: string | null;
  license?: string | null;
  source_url?: string | null;
  mime_type?: string | null;
  is_primary?: boolean;
  sort_order?: number;
};

function apiToBird(data: ApiBird): Bird {
  const media = (data.media?.length ? data.media : data.bird_media ?? []);
  const mediaList: BirdMedia[] = media.map((m) => ({
    kind: m.kind ?? '',
    url: m.url ?? '',
    title: m.title ?? undefined,
    credit: m.credit ?? undefined,
    license: m.license ?? undefined,
    sourceUrl: m.source_url ?? undefined,
    mimeType: m.mime_type ?? undefined,
    isPrimary: m.is_primary ?? false,
    sortOrder: m.sort_order,
  }));
  const audio = mediaList.find((m) => m.kind === 'audio');
  return {
    id: data.id || data.common_name || 'sem-identificador',
    name: data.common_name || data.name || data.scientific_name || 'Espécie sem nome verificado',
    scientific: data.scientific_name || 'Não disponível',
    status: data.conservation_status || data.rarity || data.status || 'Informação não registada',
    habitat: data.habitat || 'Hábitat não registado',
    rarity: data.rarity,
    conservationStatus: data.conservation_status,
    image: data.image_url ? { uri: data.image_url } : undefined,
    imageCredit: data.image_credit || undefined,
    imageLicense: data.image_license || undefined,
    imageSourceUrl: data.image_source_url || undefined,
    endemic: data.endemic,
    habitatNotes: data.description || undefined,
    dietNotes: data.diet || undefined,
    distribution: data.distribution || undefined,
    scientificSource: data.scientific_source || undefined,
    orderName: data.order_name || undefined,
    familyName: data.family_name || undefined,
    audioUrl: audio?.url ?? undefined,
    media: mediaList.length ? mediaList : undefined,
  };
}

async function getJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    const error: HttpError = new Error(`O catálogo devolveu ${response.status}.`);
    error.statusCode = response.status;
    throw error;
  }
  return response.json() as Promise<T>;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function filterLocalBirds(filters: BirdListFilters): Bird[] {
  const q = normalize(filters.q?.trim() ?? '');
  return DEFAULT_BIRDS.filter((bird) => {
    if (q) {
      const haystack = normalize(`${bird.name} ${bird.scientific} ${bird.habitat}`);
      if (!haystack.includes(q)) return false;
    }
    if (filters.habitat && bird.habitat !== filters.habitat) return false;
    if (filters.rarity && bird.rarity !== filters.rarity) return false;
    if (filters.conservation_status && bird.conservationStatus !== filters.conservation_status) return false;
    if (filters.endemic !== undefined && bird.endemic !== filters.endemic) return false;
    return true;
  });
}

export async function loadBirds(
  options: LoadBirdsOptions = {},
): Promise<BirdListPage> {
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Math.floor(options.pageSize ?? 20)));
  const filters = options.filters ?? {};
  const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
  if (filters.q) params.set('q', filters.q);
  if (filters.habitat) params.set('habitat', filters.habitat);
  if (filters.rarity) params.set('rarity', filters.rarity);
  if (filters.conservation_status) params.set('conservation_status', filters.conservation_status);
  if (filters.endemic !== undefined) params.set('endemic', String(filters.endemic));

  try {
    const data = await getJson<{ items: ApiBird[]; page: number; page_size: number; total: number | null }>(
      `/api/birds/?${params.toString()}`,
      { signal: options.signal },
    );
    return {
      items: (data.items ?? []).map(apiToBird),
      page: data.page ?? page,
      page_size: data.page_size ?? pageSize,
      total: typeof data.total === 'number' ? data.total : null,
    };
  } catch {
    // Fallback de desenvolvimento: fichas locais quando o catálogo real não responde.
    const filtered = filterLocalBirds(filters);
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      page,
      page_size: pageSize,
      total: filtered.length,
    };
  }
}

export async function loadBirdById(id: string): Promise<Bird | null> {
  try {
    const data = await getJson<ApiBird>(`/api/birds/${encodeURIComponent(id)}`);
    return data ? apiToBird(data) : null;
  } catch (error) {
    if ((error as HttpError).statusCode === 404) return null;
    const local = DEFAULT_BIRDS.find((bird) => bird.id === id);
    if (local) return local;
    throw error;
  }
}

/**
 * Procura uma ave pelo nome comum ou científico (endpoint público `q`).
 * Usado pelo ecrã de identificação para ligar o resultado à ficha da espécie.
 */
export async function findBirdByName(name: string): Promise<Bird | null> {
  const normalized = normalize(name.trim());
  if (!normalized) return null;
  const page = await loadBirds({ filters: { q: name.trim() }, pageSize: 20 });
  return (
    page.items.find((bird) => normalize(`${bird.name} ${bird.scientific}`).includes(normalized)) ?? null
  );
}
