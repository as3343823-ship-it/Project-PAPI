/**
 * Cliente administrativo do catálogo. Todas as chamadas usam o token da sessão
 * Supabase; o backend verifica o papel e a RLS repete a verificação na base.
 */
import { getSupabaseClient, getSupabaseSession, refreshSupabaseSession } from './auth';
import { API_BASE_URL } from './env';

export class AdminServiceError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'AdminServiceError';
    this.status = status;
  }
}

export type AdminBird = {
  id: string;
  name: string;
  scientific_name: string;
  description?: string | null;
  habitat?: string | null;
  distribution?: string | null;
  conservation_status?: string | null;
  endemic: boolean;
  is_active: boolean;
  order_name?: string | null;
  family_name?: string | null;
  common_names?: string[];
  diet?: string | null;
  behavior?: string | null;
  physical_traits?: string | null;
  reproduction?: string | null;
  vocalization?: string | null;
  sexual_dimorphism?: string | null;
  curiosities?: string | null;
  scientific_source?: string | null;
  verified_at?: string | null;
  image_url?: string | null;
  image_credit?: string | null;
  image_license?: string | null;
  image_source_url?: string | null;
  media?: AdminMedia[];
};

export type AdminMedia = {
  id: string;
  bird_id?: string;
  kind: 'image' | 'audio';
  url: string;
  storage_path?: string | null;
  title?: string | null;
  description?: string | null;
  credit: string;
  license: string;
  source_url: string;
  mime_type?: string | null;
  is_primary: boolean;
  sort_order: number;
};

export type AdminStats = {
  total: number;
  active: number;
  inactive: number;
  with_image: number;
  verified: number;
  media: number;
};

export type BirdInput = {
  name: string;
  scientific_name: string;
  description?: string | null;
  habitat?: string | null;
  distribution?: string | null;
  conservation_status?: string | null;
  endemic?: boolean;
  is_active?: boolean;
  order_name?: string | null;
  family_name?: string | null;
  common_names?: string[];
  diet?: string | null;
  behavior?: string | null;
  physical_traits?: string | null;
  reproduction?: string | null;
  vocalization?: string | null;
  sexual_dimorphism?: string | null;
  curiosities?: string | null;
  scientific_source?: string | null;
  image_url?: string | null;
  image_credit?: string | null;
  image_license?: string | null;
  image_source_url?: string | null;
};

export type MediaInput = {
  kind: 'image' | 'audio';
  url: string;
  storage_path?: string | null;
  title?: string | null;
  description?: string | null;
  credit: string;
  license: string;
  source_url: string;
  mime_type?: string | null;
  is_primary?: boolean;
  sort_order?: number;
};

interface ApiErrorBody {
  error?: { message?: string };
}

async function adminRequest<T>(
  path: string,
  init: RequestInit = {},
  retryAfterRefresh = true,
): Promise<T> {
  const session = await getSupabaseSession();
  if (!session) {
    throw new AdminServiceError('Inicia sessão com uma conta administrativa.', 401);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new AdminServiceError(
      'Não foi possível ligar à API. Confirma se o FastAPI está em execução.',
    );
  }

  if (response.status === 401 && retryAfterRefresh) {
    try {
      if (await refreshSupabaseSession()) return adminRequest<T>(path, init, false);
    } catch {
      // Mantém o 401 original; o provider de Auth trata da sessão.
    }
  }

  const body = (await response.json().catch(() => null)) as ApiErrorBody | T | null;
  if (!response.ok) {
    const message =
      (body as ApiErrorBody | null)?.error?.message ||
      `O pedido administrativo falhou (HTTP ${response.status}).`;
    throw new AdminServiceError(message, response.status);
  }
  return body as T;
}

export async function checkAdminAccess(): Promise<boolean> {
  try {
    await adminRequest<{ role: string }>('/api/admin/me');
    return true;
  } catch (error) {
    if (error instanceof AdminServiceError && [401, 403].includes(error.status ?? 0)) {
      return false;
    }
    throw error;
  }
}

export function fetchAdminStats(): Promise<AdminStats> {
  return adminRequest<AdminStats>('/api/admin/stats');
}

export async function fetchAdminBirds(options: {
  page?: number;
  pageSize?: number;
  q?: string;
  active?: boolean;
} = {}): Promise<{ items: AdminBird[]; page: number; page_size: number; total: number | null }> {
  const params = new URLSearchParams({
    page: String(options.page ?? 1),
    page_size: String(options.pageSize ?? 20),
  });
  if (options.q?.trim()) params.set('q', options.q.trim());
  if (options.active !== undefined) params.set('active', String(options.active));
  return adminRequest(`/api/admin/birds?${params.toString()}`);
}

export function fetchAdminBird(id: string): Promise<AdminBird> {
  return adminRequest<AdminBird>(`/api/admin/birds/${encodeURIComponent(id)}`);
}

export function createAdminBird(input: BirdInput): Promise<AdminBird> {
  return adminRequest<AdminBird>('/api/admin/birds', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateAdminBird(id: string, input: Partial<BirdInput>): Promise<AdminBird> {
  return adminRequest<AdminBird>(`/api/admin/birds/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deactivateAdminBird(id: string): Promise<{ id: string; is_active: boolean }> {
  return adminRequest(`/api/admin/birds/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function createAdminMedia(birdId: string, input: MediaInput): Promise<AdminMedia> {
  return adminRequest<AdminMedia>(
    `/api/admin/birds/${encodeURIComponent(birdId)}/media`,
    { method: 'POST', body: JSON.stringify(input) },
  );
}

export function updateAdminMedia(id: string, input: Partial<MediaInput>): Promise<AdminMedia> {
  return adminRequest<AdminMedia>(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteAdminMedia(id: string): Promise<{ deleted: boolean }> {
  return adminRequest(`/api/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

function safeName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(-80);
}

/**
 * Envia um ficheiro local para o Supabase Storage (política RLS de admin) e
 * registra os metadados de licença/proveniência na tabela bird_media.
 */
export async function uploadAdminMedia(params: {
  birdId: string;
  kind: 'image' | 'audio';
  uri: string;
  fileName: string;
  mimeType: string;
  credit: string;
  license: string;
  sourceUrl: string;
  title?: string;
  isPrimary?: boolean;
}): Promise<AdminMedia> {
  const bucket = params.kind === 'image' ? 'bird-images' : 'bird-audio';
  const path = `${params.birdId}/${params.kind}/${Date.now()}-${safeName(params.fileName)}`;

  let bytes: ArrayBuffer;
  try {
    bytes = await (await fetch(params.uri)).arrayBuffer();
  } catch {
    throw new AdminServiceError('Não foi possível ler o ficheiro selecionado.');
  }

  const storage = getSupabaseClient().storage.from(bucket);
  const { error } = await storage.upload(path, bytes, {
    contentType: params.mimeType,
    upsert: false,
  });
  if (error) {
    throw new AdminServiceError(`O envio do ficheiro falhou: ${error.message}`);
  }

  const { data } = storage.getPublicUrl(path);
  return createAdminMedia(params.birdId, {
    kind: params.kind,
    url: data.publicUrl,
    storage_path: path,
    title: params.title,
    credit: params.credit,
    license: params.license,
    source_url: params.sourceUrl,
    mime_type: params.mimeType,
    is_primary: params.isPrimary ?? false,
  });
}
