/**
 * Cliente da identificação por fotografia (`POST /api/ai/classify`).
 *
 * O endpoint é protected: requer token válido do Supabase Auth. Aceita
 * JPEG/PNG/WebP, até 10 MiB (docs/API_CONTRACT.md) — o tamanho e o formato
 * são validados pelo backend; a validação client-side de formato acontece
 * no ecrã antes do envio. O backend usa BioCLIP-2 em modo zero-shot sobre os
 * nomes científicos do catálogo; sem os rótulos instalados responde `503`,
 * tratado de forma real pelo ecrã (sem resultados simulados).
 */
import { getSupabaseSession } from './auth';
import { API_BASE_URL } from './env';
import type { Bird } from './birdCatalog';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

interface Prediction {
  class_name?: string;
  scientific_name?: string;
  common_name?: string | null;
  confidence?: number;
}

interface ClassifyResponse {
  predictions?: Prediction[];
  model?: {
    architecture?: string;
    class_count?: number;
  };
}

export interface IdentificationResult {
  commonName: string | null;
  scientificName: string | null;
  confidence: number | null;
  bird: Bird | null;
}

export function normalizePredictions(
  predictions: Prediction[] | null | undefined,
): IdentificationResult[] {
  return (predictions ?? [])
    .filter((prediction) => prediction && typeof prediction === 'object')
    .map((prediction) => {
      // O modelo devolve `class_name` como slug de pasta (ex.: "tauraco-erythrolophus").
      // Só usamos o valor como nome comum quando já é legível por humanos.
      const rawClass = prediction.class_name;
      const isSlug =
        typeof rawClass === 'string' &&
        /^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(rawClass);
      const providedCommon =
        typeof prediction.common_name === 'string' && prediction.common_name.trim()
          ? prediction.common_name.trim()
          : null;
      return {
        commonName:
          providedCommon ?? (typeof rawClass === 'string' && rawClass && !isSlug ? rawClass : null),
        scientificName:
          typeof prediction.scientific_name === 'string' && prediction.scientific_name
            ? prediction.scientific_name
            : null,
        confidence:
          typeof prediction.confidence === 'number' && Number.isFinite(prediction.confidence)
            ? prediction.confidence
            : null,
        bird: null,
      };
    });
}

export async function uploadImageForClassification(
  fileUri: string,
  fileName = 'olondjila-foto.jpg',
  signal?: AbortSignal,
): Promise<ClassifyResponse> {
  const session = await getSupabaseSession();
  if (!session) throw new Error('A autenticação não está iniciada.');
  const formData = new FormData();
  // O FormData do RN aceita `{ uri, type, name }` — o cast replica a forma do runtime.
  formData.append('file', { uri: fileUri, type: 'image/jpeg', name: fileName } as unknown as string);
  const response = await fetch(`${API_BASE_URL}/api/ai/classify`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.accessToken}` },
    body: formData,
    signal,
  });
  const body = (await response.json().catch(() => null)) as {
    error?: { message?: string };
  } | null;
  if (!response.ok) {
    throw new Error(
      body?.error?.message || `A classificação falhou (HTTP ${response.status}).`,
    );
  }
  return (body ?? {}) as ClassifyResponse;
}
