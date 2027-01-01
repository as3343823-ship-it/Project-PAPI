import type { Bird, BirdMedia } from '../services/birdCatalog';

export type SheetPhoto = {
  source: number | { uri: string };
  caption: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export type SheetReference = SheetPhoto & { terms: readonly string[] };

const TURACO = 'tauraco erythrolophus';
const turacoPhotos: SheetPhoto[] = [
  {
    source: require('../../assets/turaco.jpg'),
    caption: 'Pungo Andongo, Malanje, Angola',
    credit: 'Irene / iNaturalist',
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tauraco_erythrolophus_-_Irene_-_604618750.jpeg',
  },
  {
    source: require('../../assets/turaco-londres.jpg'),
    caption: 'Jardim Zoológico de Londres, Reino Unido',
    credit: 'David Castor',
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:R%C3%B6dkronad_turako.jpg',
  },
  {
    source: require('../../assets/turaco-palm-beach.jpg'),
    caption: 'Jardim Zoológico de Palm Beach, EUA',
    credit: 'Stevengotz',
    license: 'CC0 1.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red_Crested_Turaco-1.jpg',
  },
];

const turacoHabitat: SheetReference = {
  source: require('../../assets/floresta-galeria-mbam.jpg'),
  caption: 'Floresta de galeria no rio Mbam, Camarões. Exemplo do tipo de habitat, não um registo da ave nem uma fotografia de Angola.',
  terms: ['floresta de galeria', 'florestas de galeria'],
  credit: 'UJung',
  license: 'CC BY-SA 3.0',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gallery_Forrest_Mbam.JPG',
};

const cossifaDiet: SheetReference = {
  source: require('../../assets/formigas-ilustracao.jpg'),
  caption: 'Formigas-tecelãs nos Camarões. Exemplo do grupo alimentar; o guia não identifica as espécies de formiga consumidas.',
  terms: ['formigas'],
  credit: 'Karmesinkoenig',
  license: 'CC BY-SA 2.0 DE',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oecophylla_longinoda.jpg',
};

function normalizeLicense(license: string): string {
  return license.trim().replace(/\s+/g, ' ').replace(/-/g, ' ').toUpperCase();
}

const ALLOWED_LICENSE_PATTERN = /^CC\s+(?:0(?:\s+1\.0)?|BY(?:\s+SA)?\s+[1-4]\.0(?:\s+[A-Z]{2})?)$/;

function licensedMedia(media: BirdMedia, caption: string): SheetPhoto | null {
  const { url, credit, license, sourceUrl, title } = media;
  // CC BY-NC is excluded until the app's commercial status is decided.
  const normalized = license ? normalizeLicense(license) : '';
  if (!/^https?:\/\//i.test(url) || !credit?.trim() || !normalized ||
      !ALLOWED_LICENSE_PATTERN.test(normalized) ||
      !sourceUrl || !/^https?:\/\//i.test(sourceUrl)) return null;
  return { source: { uri: url }, caption: title?.trim() || caption, credit, license: license!.trim(), sourceUrl };
}

export function sheetRecording(bird: Bird) {
  for (const media of [...(bird.media ?? [])].sort((a, b) => Number(!!b.isPrimary) - Number(!!a.isPrimary))) {
    if (media.kind !== 'audio') continue;
    const attributed = licensedMedia(media, 'Gravação do canto');
    if (attributed) return { ...attributed, url: media.url };
  }
  return null;
}

export function sheetPhotos(bird: Bird): SheetPhoto[] {
  const local = bird.scientific.trim().toLowerCase() === TURACO ? turacoPhotos : [];
  const media = [...(bird.media ?? [])]
    .filter((item) => item.kind === 'image')
    .sort((a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary)) ||
      (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (bird.image && typeof bird.image !== 'number') {
    media.push({ kind: 'image', url: bird.image.uri, credit: bird.imageCredit,
      license: bird.imageLicense, sourceUrl: bird.imageSourceUrl });
  }
  const photos = [...local];
  const urls = new Set(photos.map((photo) => photo.sourceUrl));
  const imageUrls = new Set<string>();
  for (const item of media) {
    const photo = licensedMedia(item, bird.name);
    if (!photo || urls.has(photo.sourceUrl) || imageUrls.has(item.url)) continue;
    photos.push(photo);
    urls.add(photo.sourceUrl);
    imageUrls.add(item.url);
  }
  return photos.slice(0, 3);
}

export function sheetReferences(bird: Bird, kind: 'habitat' | 'diet'): SheetReference[] {
  const scientific = bird.scientific.trim().toLowerCase();
  if (kind === 'habitat' && scientific === TURACO) return [turacoHabitat];
  if (kind === 'diet' && scientific === 'cossypha heinrichi') return [cossifaDiet];
  return [];
}
