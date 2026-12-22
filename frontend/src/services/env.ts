import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type ApiEnvironment = 'development' | 'preview' | 'production';

const extra = (Constants.expoConfig?.extra ?? {}) as {
  apiEnvironment?: string;
  apiBaseUrl?: string;
  apiEnvironments?: Record<string, string>;
  supabaseUrl?: string;
  supabasePublishableKey?: string;
};

const environment: ApiEnvironment =
  extra.apiEnvironment === 'preview' || extra.apiEnvironment === 'production'
    ? extra.apiEnvironment
    : 'development';

/**
 * URL da API por ambiente. A base padrão de desenvolvimento é `http://127.0.0.1:8000`
 * (contrato documentado em docs/API_CONTRACT.md).
 * EXPO_PUBLIC_API_BASE_URL pode definir o endpoint no desenvolvimento. `app.json`
 * também pode fornecer apiBaseUrl/apiEnvironments para preview e production.
 */
export const API_BASE_URL: string =
  resolveApiBaseUrl(
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
      extra.apiBaseUrl?.trim() ||
      extra.apiEnvironments?.[environment]?.trim() ||
      'http://127.0.0.1:8000',
  );

function resolveApiBaseUrl(configuredUrl: string): string {
  const normalizedUrl = configuredUrl.replace(/\/+$/, '');
  if (!__DEV__) return normalizedUrl;

  try {
    const url = new URL(normalizedUrl);
    const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    const isLoopback = ['localhost', '127.0.0.1', '::1'].includes(host);
    if (!isLoopback || url.protocol !== 'http:') return normalizedUrl;

    const runtimeHostUri = (Constants.expoConfig as { hostUri?: string } | null)?.hostUri;
    if (runtimeHostUri) {
      const runtimeHost = new URL(`http://${runtimeHostUri}`).hostname;
      const normalizedRuntimeHost = runtimeHost.replace(/^\[|\]$/g, '').toLowerCase();
      if (!['localhost', '127.0.0.1', '::1'].includes(normalizedRuntimeHost)) {
        url.hostname = runtimeHost;
        return url.toString().replace(/\/$/, '');
      }
    }

    if (Platform.OS === 'android') {
      url.hostname = '10.0.2.2';
      return url.toString().replace(/\/$/, '');
    }
  } catch {
    // Return the configured value so normal request handling can surface an actionable error.
  }

  return normalizedUrl;
}

/**
 * Configuração pública do Supabase. No Expo, prefere as variáveis EXPO_PUBLIC_* de
 * `frontend/.env`; `app.json` extra continua como fallback. A chave publishable vai
 * no bundle por desenho; nunca usar `service_role`, `sb_secret_*` ou JWT secret.
 */
const publicSupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const publicSupabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

export const SUPABASE_URL: string = publicSupabaseUrl || extra.supabaseUrl?.trim() || '';
export const SUPABASE_PUBLISHABLE_KEY: string =
  publicSupabaseKey || extra.supabasePublishableKey?.trim() || '';
