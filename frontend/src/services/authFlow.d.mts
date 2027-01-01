import type { SupabaseClient, User } from '@supabase/supabase-js';

export const MIN_PASSWORD_LENGTH: number;
export function isAllowedSupabaseUrl(value: string): boolean;
export function resolveSupabaseUrlForPlatform(value: string, platform: string, isDevelopment: boolean): string;
export function isValidEmail(value: string): boolean;
export function validateLoginInput(email: string, password: string): { email: string | null; password: string | null };
export function validateRegistrationInput(input: {
  name: string;
  email: string;
  province: string;
  password: string;
}): string | null;
export function authErrorMessage(error: unknown, operation: string): string;
export function performSignIn(client: SupabaseClient, email: string, password: string): Promise<{
  user: User | null;
  accessToken: string | null;
}>;
export function performGoogleOAuth(
  client: SupabaseClient,
  openAuthSession: (url: string, redirectTo: string) => Promise<{ type: string; url?: string }>,
  redirectTo: string,
): Promise<{ user: User | null; cancelled: boolean }>;
export function performSignUp(
  client: SupabaseClient,
  email: string,
  password: string,
  metadata: { full_name: string; province: string },
  emailRedirectTo: string,
): Promise<{ user: User | null; accessToken: string | null; pending: boolean }>;
export function performPasswordRecovery(client: SupabaseClient, email: string, redirectTo: string): Promise<void>;
export function performPasswordUpdate(client: SupabaseClient, password: string): Promise<User>;
export function performSignOut(client: SupabaseClient): Promise<void>;
export function parseAuthCallback(rawUrl: string): {
  code: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  type: string | null;
} | null;
export function performAuthCallback(client: SupabaseClient, rawUrl: string, recovery?: boolean): Promise<{
  user: User | null;
  type: string | null;
}>;
