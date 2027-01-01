/** Supabase Auth client, with secure native session persistence. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './env';
import {
  authErrorMessage,
  isAllowedSupabaseUrl,
  parseAuthCallback,
  performAuthCallback,
  performGoogleOAuth,
  performPasswordRecovery,
  performPasswordUpdate,
  performSignIn,
  performSignOut,
  performSignUp,
  resolveSupabaseUrlForPlatform,
} from './authFlow.mjs';
import { createAuthStorage } from './authStorage.mjs';

export class AuthServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthServiceError';
  }
}

export function isSupabaseConfigured(): boolean {
  if (!SUPABASE_URL.trim() || !SUPABASE_PUBLISHABLE_KEY.trim()) return false;
  return isAllowedSupabaseUrl(SUPABASE_URL);
}

const sessionStorage = createAuthStorage(Platform.OS, SecureStore, AsyncStorage);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new AuthServiceError(
      'A autenticação não está configurada no app. Define EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
    );
  }
  if (!client) {
    const runtimeSupabaseUrl = resolveSupabaseUrlForPlatform(SUPABASE_URL, Platform.OS, __DEV__);
    client = createClient(runtimeSupabaseUrl, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: sessionStorage,
        autoRefreshToken: true,
        persistSession: true,
        // Callback routes process PKCE/token URLs explicitly on every platform.
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    });
  }
  return client;
}

function withAuthErrors<T>(operation: string, action: () => Promise<T>): Promise<T> {
  return action().catch((error: unknown) => {
    if (error instanceof AuthServiceError) throw error;
    if (error instanceof Error && error.name === 'AuthFlowError') {
      throw new AuthServiceError(error.message);
    }
    throw new AuthServiceError(authErrorMessage(error, operation));
  });
}

export function getAuthRedirectUrl(path: 'auth/callback' | 'redefinir-palavra-passe'): string {
  return Linking.createURL(path);
}

export interface SupabaseSessionInfo {
  accessToken: string;
  userEmail: string | null;
  user: User;
  expiresAt?: string;
}

export async function getSupabaseSession(): Promise<SupabaseSessionInfo | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw new AuthServiceError('Não foi possível recuperar a sessão guardada.');
  const session = data.session;
  if (!session?.access_token) return null;
  return {
    accessToken: session.access_token,
    userEmail: session.user?.email ?? null,
    user: session.user,
    expiresAt: session.expires_at
      ? new Date(session.expires_at * 1000).toISOString()
      : undefined,
  };
}

export async function refreshSupabaseSession(): Promise<boolean> {
  await ensureConfigured();
  return withAuthErrors('login', async () => {
    const { data, error } = await getSupabaseClient().auth.refreshSession();
    if (error) throw error;
    return Boolean(data.session?.access_token);
  });
}

async function ensureConfigured(): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new AuthServiceError(
      'A autenticação não está configurada no app. A configurar pelo proprietário.',
    );
  }
}

export async function signInWithPassword(
  email: string,
  password: string,
): Promise<{ user: User | null; accessToken: string | null }> {
  await ensureConfigured();
  return withAuthErrors('login', () =>
    performSignIn(getSupabaseClient(), email.trim(), password),
  );
}

export async function signInWithGoogle(): Promise<{
  user: User | null;
  cancelled: boolean;
  redirecting?: boolean;
}> {
  await ensureConfigured();
  const supabase = getSupabaseClient();
  const redirectTo = getAuthRedirectUrl('auth/callback');

  // On web Supabase must own the top-level redirect; native platforms use the
  // system auth session and exchange the returned PKCE code in this process.
  if (Platform.OS === 'web') {
    return withAuthErrors('google', async () => {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) throw error;
      return { user: null, cancelled: false, redirecting: true };
    });
  }

  return withAuthErrors('google', () =>
    performGoogleOAuth(
      supabase,
      (url, callbackUrl) => WebBrowser.openAuthSessionAsync(url, callbackUrl),
      redirectTo,
    ),
  );
}

export async function signUp(
  email: string,
  password: string,
  fullName: string,
  province: string,
): Promise<{ user: User | null; accessToken: string | null; pending: boolean }> {
  await ensureConfigured();
  return withAuthErrors('signup', () =>
    performSignUp(
      getSupabaseClient(),
      email.trim(),
      password,
      { full_name: fullName.trim(), province: province.trim() },
      getAuthRedirectUrl('auth/callback'),
    ),
  );
}

export async function resetPasswordForEmail(email: string): Promise<void> {
  await ensureConfigured();
  return withAuthErrors('recovery', () =>
    performPasswordRecovery(
      getSupabaseClient(),
      email.trim(),
      getAuthRedirectUrl('redefinir-palavra-passe'),
    ),
  );
}

export async function completeAuthCallback(
  rawUrl: string,
  recovery = false,
): Promise<{ user: User | null; type: string | null }> {
  await ensureConfigured();
  const callbackType = parseAuthCallback(rawUrl)?.type;
  return withAuthErrors(recovery || callbackType === 'recovery' ? 'reset' : 'callback', () =>
    performAuthCallback(getSupabaseClient(), rawUrl, recovery),
  );
}

export function isAuthCallbackUrl(rawUrl: string): boolean {
  return parseAuthCallback(rawUrl) !== null;
}

export async function completePasswordReset(password: string): Promise<User> {
  await ensureConfigured();
  return withAuthErrors('reset', () => performPasswordUpdate(getSupabaseClient(), password));
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  return withAuthErrors('logout', () => performSignOut(getSupabaseClient()));
}

export async function getSupabaseUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) return null;
  return withAuthErrors('login', async () => {
    const { data, error } = await getSupabaseClient().auth.getUser();
    if (error) throw error;
    return data.user;
  });
}
