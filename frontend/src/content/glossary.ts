/**
 * Glossário de campo do Olondjila.
 *
 * As definições são gerais e editoriais: explicam o vocabulário usado nas
 * fichas sem acrescentar dados sobre uma espécie concreta. O texto de cada
 * ficha continua a ser a única fonte para o que está registado sobre a ave.
 */

export type GlossaryCategory =
  | 'Anatomia'
  | 'Ecologia'
  | 'Comportamento'
  | 'Reprodução'
  | 'Alimentação'
  | 'Taxonomia'
  | 'Conservação';

export type GlossaryEntry = {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  /**
   * Formas que devem abrir a mesma entrada. A pesquisa ignora maiúsculas e
   * acentos; variantes de plural e de ortografia ficam aqui.
   */
  aliases: string[];
};

export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'subespecie',
    term: 'Subespécie',
    category: 'Taxonomia',
    definition:
      'População geográfica que difere de forma consistente de outras populações da mesma espécie. Em taxonomia, recebe um terceiro nome, como em Pitta angolensis angolensis.',
    aliases: ['subespécies', 'subsp.', 'ssp.'],
  },
  {
    id: 'solitario',
    term: 'Solitário',
    category: 'Comportamento',
    definition: 'Que vive sozinho ou em pares, sem formar bandos.',
    aliases: ['solitária', 'solitários', 'solitárias'],
  },
  {
    id: 'nidificar',
    term: 'Nidificar',
    category: 'Reprodução',
    definition: 'Construir ou ocupar um ninho e aí criar a descendência.',
    aliases: ['nidifica', 'nidificam', 'nidificação', 'nidificante', 'nidificantes', 'nidificou'],
  },
  {
    id: 'sobrancelha',
    term: 'Sobrancelha',
    category: 'Anatomia',
    definition: 'Faixa de penas acima do olho; também chamada supercílio.',
    aliases: ['sobrancelhas', 'supercílio', 'supercílios'],
  },
  {
    id: 'bando',
    term: 'Bando',
    category: 'Comportamento',
    definition: 'Grupo de aves que se desloca ou alimenta em conjunto.',
    aliases: ['bandos'],
  },
  {
    id: 'plumagem',
    term: 'Plumagem',
    category: 'Anatomia',
    definition:
      'Conjunto de penas que cobre o corpo da ave. Pode variar com a idade, a estação e a fase reprodutora.',
    aliases: ['plumagens'],
  },
  {
    id: 'plumagem-reprodutora',
    term: 'Plumagem reprodutora',
    category: 'Reprodução',
    definition:
      'Plumagem que surge na época de reprodução, frequentemente mais vistosa; também chamada plumagem nupcial.',
    aliases: ['plumagem nupcial', 'plumagem de reprodução', 'plumagens reprodutoras'],
  },
  {
    id: 'nao-reprodutor',
    term: 'Não-reprodutor',
    category: 'Reprodução',
    definition:
      'Ave que não está na época de reprodução e que, em muitas espécies, apresenta plumagem mais discreta.',
    aliases: ['não-reprodutores', 'não reprodutor', 'não reprodutores'],
  },
  {
    id: 'flancos',
    term: 'Flancos',
    category: 'Anatomia',
    definition: 'Laterais do corpo, entre as asas e o ventre.',
    aliases: ['flanco'],
  },
  {
    id: 'uropigio',
    term: 'Uropígio',
    category: 'Anatomia',
    definition: 'Conjunto de penas na parte superior da base da cauda.',
    aliases: ['uropígios'],
  },
  {
    id: 'manto',
    term: 'Manto',
    category: 'Anatomia',
    definition: 'Parte superior das costas e das asas, entre a nuca e o uropígio.',
    aliases: ['mantos'],
  },
  {
    id: 'coberturas',
    term: 'Coberturas',
    category: 'Anatomia',
    definition:
      'Penas que cobrem a base das asas ou da cauda. As coberturas inferiores revestem a parte de baixo da asa.',
    aliases: ['cobertura', 'coberteira', 'coberteiras', 'coberturas inferiores das asas'],
  },
  {
    id: 'escapulares',
    term: 'Escapulares',
    category: 'Anatomia',
    definition:
      'Penas do ombro, na parte superior da base da asa; podem formar uma barra ou mancha visível.',
    aliases: ['escapular', 'barra escapular'],
  },
  {
    id: 'primarias',
    term: 'Primárias',
    category: 'Anatomia',
    definition: 'Penas longas da parte exterior da asa, usadas no voo.',
    aliases: ['primária'],
  },
  {
    id: 'secundarias',
    term: 'Secundárias',
    category: 'Anatomia',
    definition: 'Penas da parte interior da asa, entre as coberturas e o corpo.',
    aliases: ['secundária'],
  },
  {
    id: 'sub-caudais',
    term: 'Sub-caudais',
    category: 'Anatomia',
    definition:
      'Penas que revestem a parte inferior da base da cauda; também chamadas infra-caudais.',
    aliases: ['subcaudais', 'infra-caudais', 'infracaudais', 'infra-caudal'],
  },
  {
    id: 'crista',
    term: 'Crista',
    category: 'Anatomia',
    definition:
      'Conjunto de penas eriçadas na parte superior da cabeça, por vezes coloridas e usadas em exibições.',
    aliases: ['cristas'],
  },
  {
    id: 'capuz',
    term: 'Capuz',
    category: 'Anatomia',
    definition: 'Conjunto de penas da cabeça e do pescoço que forma uma área de cor distinta.',
    aliases: ['capuzes'],
  },
  {
    id: 'coroa',
    term: 'Coroa',
    category: 'Anatomia',
    definition: 'Parte superior da cabeça, entre a testa e a nuca.',
    aliases: ['coroas'],
  },
  {
    id: 'estrias',
    term: 'Estrias',
    category: 'Anatomia',
    definition:
      'Linhas ou riscas estreitas na plumagem, geralmente mais escuras ou mais claras do que o fundo.',
    aliases: ['estria', 'estriado', 'estriada', 'estriados', 'estriadas'],
  },
  {
    id: 'colonia',
    term: 'Colónia',
    category: 'Reprodução',
    definition: 'Grupo de aves que nidifica próximo umas das outras, por vezes no mesmo local.',
    aliases: ['colónias'],
  },
  {
    id: 'crias',
    term: 'Crias',
    category: 'Reprodução',
    definition: 'Aves jovens ainda dependentes dos progenitores.',
    aliases: [],
  },
  {
    id: 'nomada',
    term: 'Nómada',
    category: 'Comportamento',
    definition:
      'Que se desloca de forma irregular à procura de alimento ou de condições favoráveis, sem migração fixa.',
    aliases: ['nómadas', 'nômade', 'nômades'],
  },
  {
    id: 'migrador-nidificante',
    term: 'Migrador nidificante',
    category: 'Comportamento',
    definition: 'Ave migradora que se desloca para uma área para nidificar.',
    aliases: [
      'migradora nidificante',
      'migradores nidificantes',
      'migradoras nidificantes',
    ],
  },
  {
    id: 'residente',
    term: 'Residente',
    category: 'Comportamento',
    definition: 'Que permanece na mesma região durante todo o ano, sem migração regular.',
    aliases: ['residentes'],
  },
  {
    id: 'arboricola',
    term: 'Arborícola',
    category: 'Comportamento',
    definition: 'Que vive ou passa a maior parte do tempo nas árvores.',
    aliases: ['arborícolas'],
  },
  {
    id: 'parada-nupcial',
    term: 'Parada nupcial',
    category: 'Comportamento',
    definition:
      'Conjunto de exibições de cortejo, como cantos, voos ou apresentação de penas.',
    aliases: ['paradas nupciais', 'cortejo', 'cortejos'],
  },
  {
    id: 'granivoro',
    term: 'Granívoro',
    category: 'Alimentação',
    definition: 'Que se alimenta principalmente de sementes.',
    aliases: ['granívora', 'granívoros', 'granívoras', 'granivoria'],
  },
  {
    id: 'invertebrados',
    term: 'Invertebrados',
    category: 'Alimentação',
    definition:
      'Animais sem coluna vertebral, como insectos, aranhas, moluscos e minhocas.',
    aliases: ['invertebrado', 'invertebrada', 'invertebradas'],
  },
  {
    id: 'endemico',
    term: 'Endémico',
    category: 'Conservação',
    definition:
      'Que ocorre naturalmente apenas numa área geográfica limitada; em Angola, uma espécie endémica só existe no país.',
    aliases: ['endémica', 'endémicos', 'endémicas', 'endemismo'],
  },
  {
    id: 'habitat',
    term: 'Habitat',
    category: 'Ecologia',
    definition: 'Conjunto de condições e recursos onde uma espécie vive.',
    aliases: ['habitats'],
  },
  {
    id: 'miombo',
    term: 'Miombo',
    category: 'Ecologia',
    definition:
      'Floresta sazonal dominada por árvores dos géneros Brachystegia, Julbernardia e Isoberlinia, típica do centro e sul de África.',
    aliases: ['miombos'],
  },
  {
    id: 'mopane',
    term: 'Mopane',
    category: 'Ecologia',
    definition:
      'Formação dominada pela árvore Colophospermum mopane, típica de regiões quentes e secas do sul de Angola.',
    aliases: ['mopanes'],
  },
  {
    id: 'floresta-galeria',
    term: 'Floresta de galeria',
    category: 'Ecologia',
    definition:
      'Floresta que acompanha cursos de água em regiões mais secas, formando corredores.',
    aliases: ['florestas de galeria'],
  },
  {
    id: 'savana',
    term: 'Savana',
    category: 'Ecologia',
    definition:
      'Formação de gramíneas com árvores ou arbustos dispersos, com estação seca marcada.',
    aliases: ['savanas'],
  },
  {
    id: 'zonas-humidas',
    term: 'Zonas húmidas',
    category: 'Ecologia',
    definition:
      'Áreas com água permanente ou sazonal, como pântanos, margens de rios e lagos.',
    aliases: [
      'zona húmida',
      'zonas úmidas',
      'zona úmida',
      'áreas húmidas',
      'área húmida',
      'áreas úmidas',
      'área úmida',
    ],
  },
  {
    id: 'ripario',
    term: 'Ripário',
    category: 'Ecologia',
    definition: 'Relativo às margens de rios e outros cursos de água.',
    aliases: [
      'ripária',
      'ripários',
      'ripárias',
      'ribeirinho',
      'ribeirinha',
      'ribeirinhos',
      'ribeirinhas',
    ],
  },
  {
    id: 'orla',
    term: 'Orla',
    category: 'Ecologia',
    definition: 'Zona de transição entre dois habitats, como a margem de uma floresta.',
    aliases: ['orlas'],
  },
  {
    id: 'mato',
    term: 'Mato',
    category: 'Ecologia',
    definition: 'Vegetação arbustiva baixa e densa; também chamada matagal.',
    aliases: ['matos', 'matagal', 'matagais'],
  },
  {
    id: 'pantano',
    term: 'Pântano',
    category: 'Ecologia',
    definition: 'Zona húmida com água pouco profunda e vegetação herbácea.',
    aliases: ['pântanos'],
  },
  {
    id: 'planalto',
    term: 'Planalto',
    category: 'Ecologia',
    definition: 'Área elevada e relativamente plana.',
    aliases: ['planaltos'],
  },
  {
    id: 'escarpa',
    term: 'Escarpa',
    category: 'Ecologia',
    definition: 'Vertente íngreme que separa dois níveis de terreno.',
    aliases: ['escarpas'],
  },
  {
    id: 'gramineas',
    term: 'Gramíneas',
    category: 'Ecologia',
    definition: 'Plantas herbáceas da família Poaceae, como capins e bambus.',
    aliases: ['gramínea'],
  },
  {
    id: 'estatuto-conservacao',
    term: 'Estatuto de conservação',
    category: 'Conservação',
    definition:
      'Categoria que resume o risco de extinção de uma espécie, como Pouco Preocupante ou Em Perigo.',
    aliases: ['estado de conservação', 'categoria de conservação'],
  },
  {
    id: 'estatuto-guia',
    term: 'Estatuto no guia',
    category: 'Conservação',
    definition:
      'Avaliação de abundância e distribuição feita pelo guia de campo; não é o mesmo que o estatuto de conservação da IUCN.',
    aliases: ['estatuto do guia'],
  },
  {
    id: 'iucn',
    term: 'IUCN',
    category: 'Conservação',
    definition:
      'União Internacional para a Conservação da Natureza, responsável pela Lista Vermelha de espécies ameaçadas.',
    aliases: ['Lista Vermelha', 'Lista Vermelha da IUCN'],
  },
];

type PreparedAlias = {
  alias: string;
  entry: GlossaryEntry;
};

type Candidate = {
  start: number;
  end: number;
  entry: GlossaryEntry;
};

export type GlossarySegment = {
  text: string;
  entry?: GlossaryEntry;
};

function normalizeForMatch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizeWithMap(value: string): { text: string; map: number[] } {
  let text = '';
  const map: number[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const stripped = normalizeForMatch(value[index]);
    for (let inner = 0; inner < stripped.length; inner += 1) {
      text += stripped[inner];
      map.push(index);
    }
  }

  return { text, map };
}

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && /[a-z0-9]/.test(char);
}

function isWordBoundary(text: string, start: number, end: number): boolean {
  const before = start > 0 ? text[start - 1] : undefined;
  const after = end < text.length ? text[end] : undefined;
  return !isWordChar(before) && !isWordChar(after);
}

const PREPARED_ALIASES: PreparedAlias[] = [];
for (const entry of GLOSSARY) {
  for (const alias of [entry.term, ...entry.aliases]) {
    const normalized = normalizeForMatch(alias);
    if (normalized) PREPARED_ALIASES.push({ alias: normalized, entry });
  }
}
PREPARED_ALIASES.sort(
  (a, b) => b.alias.length - a.alias.length || a.alias.localeCompare(b.alias),
);

/**
 * Divide um texto nos troços normais e nos termos que têm entrada no
 * glossário. A divisão preserva o texto original, incluindo acentos e
 * maiúsculas; os termos mais longos têm prioridade quando se sobrepõem.
 */
export function splitGlossaryTerms(value: string): GlossarySegment[] {
  if (!value) return [];

  const normalized = normalizeWithMap(value);
  const candidates: Candidate[] = [];
  const seen = new Set<string>();

  for (const { alias, entry } of PREPARED_ALIASES) {
    if (alias.length > normalized.text.length) continue;
    let fromIndex = 0;
    while (fromIndex <= normalized.text.length - alias.length) {
      const start = normalized.text.indexOf(alias, fromIndex);
      if (start === -1) break;
      const end = start + alias.length;
      if (isWordBoundary(normalized.text, start, end)) {
        const key = `${start}:${end}:${entry.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({ start, end, entry });
        }
      }
      fromIndex = start + 1;
    }
  }

  if (candidates.length === 0) return [{ text: value }];

  candidates.sort(
    (a, b) =>
      a.start - b.start ||
      b.end - b.start - (a.end - a.start) ||
      a.entry.term.localeCompare(b.entry.term),
  );

  const accepted: Candidate[] = [];
  let lastEnd = -1;
  for (const candidate of candidates) {
    if (candidate.start < lastEnd) continue;
    accepted.push(candidate);
    lastEnd = candidate.end;
  }

  const segments: GlossarySegment[] = [];
  let cursor = 0;

  for (const match of accepted) {
    const originalStart = normalized.map[match.start];
    const originalEnd = normalized.map[match.end - 1] + 1;
    if (originalStart < cursor) continue;
    if (originalStart > cursor) {
      segments.push({ text: value.slice(cursor, originalStart) });
    }
    segments.push({ text: value.slice(originalStart, originalEnd), entry: match.entry });
    cursor = originalEnd;
  }

  if (cursor < value.length) {
    segments.push({ text: value.slice(cursor) });
  }

  return segments;
}
