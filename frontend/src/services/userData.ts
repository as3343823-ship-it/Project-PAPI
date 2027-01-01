/**
 * Cliente dos serviços de persistência disponibilizados pelo Codex:
 * perfil, favoritos, progresso de aprendizagem e preferências.
 * Autenticação: token do Supabase Auth da sessão ativa, enviado ao FastAPI,
 * que valida o token em Supabase Auth e consulta PostgREST com RLS ativa.
 */
import { getSupabaseSession, refreshSupabaseSession } from './auth';
import { API_BASE_URL } from './env';

export type UserProfile = {
  user_id: string;
  display_name?: string;
  username?: string;
  avatar_url?: string;
  created_at?: string;
};

export type FavoriteRecord = {
  bird_id: string;
  created_at?: string;
  birds?: {
    id: string;
    name: string;
    scientific_name: string;
    image_url?: string;
  } | null;
};

export type LearningProgressRecord = {
  lesson_id: string;
  progress_percent: number;
  completed: boolean;
  updated_at?: string;
};

export type UserPreferences = {
  locale?: string;
  notifications_enabled?: boolean;
  offline_mode?: boolean;
  theme_dark?: boolean;
};

interface ApiErrorBody {
  error?: { code?: string; message?: string };
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  retryAfterRefresh = true,
): Promise<T> {
  const session = await getSupabaseSession();
  if (!session) throw new Error('A autenticação não está iniciada.');
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        ...(init.headers as Record<string, string> | undefined),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new Error(
      'Não foi possível ligar à API. Confirma se o FastAPI está em execução e se EXPO_PUBLIC_API_BASE_URL aponta para um endereço acessível pelo dispositivo.',
    );
  }
  if (response.status === 401 && retryAfterRefresh) {
    try {
      if (await refreshSupabaseSession()) return apiRequest<T>(path, init, false);
    } catch {
      // Preserve the API's 401 response; the Auth provider observes any SIGNED_OUT event.
    }
  }
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  if (!response.ok) {
    throw new Error(
      body?.error?.message || `A chamada à API falhou (HTTP ${response.status}).`,
    );
  }
  return body as T;
}

export async function fetchProfile(): Promise<UserProfile> {
  const data = await apiRequest<{ id: string; email: string | null; profile: UserProfile }>(
    '/api/users/me',
  );
  return data.profile ?? { user_id: data.id, display_name: data.email ?? undefined };
}

export async function updateProfile(fields: {
  display_name?: string;
  username?: string;
  avatar_url?: string;
}): Promise<UserProfile> {
  const data = await apiRequest<{ id: string; email: string | null; profile: UserProfile }>(
    '/api/users/me',
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    },
  );
  return data.profile ?? { user_id: data.id, display_name: data.email ?? undefined };
}

export async function fetchFavorites(): Promise<FavoriteRecord[]> {
  const data = await apiRequest<{ items: FavoriteRecord[] }>('/api/me/favorites');
  return data.items ?? [];
}

export async function addFavorite(birdId: string): Promise<void> {
  await apiRequest(`/api/me/favorites/${encodeURIComponent(birdId)}`, { method: 'PUT' });
}

export async function removeFavorite(birdId: string): Promise<void> {
  await apiRequest(`/api/me/favorites/${encodeURIComponent(birdId)}`, { method: 'DELETE' });
}

export async function fetchProgress(): Promise<LearningProgressRecord[]> {
  const data = await apiRequest<{ items: LearningProgressRecord[] }>('/api/me/progress');
  return data.items ?? [];
}

export async function saveProgress(
  lessonId: string,
  progressPercent: number,
  completed: boolean,
): Promise<void> {
  await apiRequest(`/api/me/progress/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ progress_percent: progressPercent, completed }),
  });
}

export async function deleteProgress(lessonId: string): Promise<void> {
  await apiRequest(`/api/me/progress/${encodeURIComponent(lessonId)}`, { method: 'DELETE' });
}

export async function fetchPreferences(): Promise<UserPreferences> {
  const data = await apiRequest<{ preferences: UserPreferences }>('/api/me/preferences');
  return data.preferences ?? {};
}

export async function savePreferences(preferences: UserPreferences): Promise<UserPreferences> {
  const data = await apiRequest<{ preferences: UserPreferences }>('/api/me/preferences', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  });
  return data.preferences ?? preferences;
}
