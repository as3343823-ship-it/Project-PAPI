export const MIN_PASSWORD_LENGTH = 8;

export function isAllowedSupabaseUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:') return Boolean(url.hostname);
    const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    return url.protocol === 'http:' && ['localhost', '127.0.0.1', '10.0.2.2', '::1'].includes(hostname);
  } catch {
    return false;
  }
}

export function resolveSupabaseUrlForPlatform(value, platform, isDevelopment) {
  if (platform !== 'android' || !isDevelopment) return value;
  try {
    const url = new URL(value);
    const hostname = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (url.protocol === 'http:' && ['localhost', '127.0.0.1', '::1'].includes(hostname)) {
      url.hostname = '10.0.2.2';
      return url.toString().replace(/\/$/, '');
    }
  } catch {
    // Keep the original so isAllowedSupabaseUrl can reject invalid configuration.
  }
  return value;
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateLoginInput(email, password) {
  return {
    email: isValidEmail(email) ? null : 'Introduz o endereço de correio eletrónico válido.',
    password:
      password.length >= MIN_PASSWORD_LENGTH
        ? null
        : `A palavra-passe deve ter, pelo menos, ${MIN_PASSWORD_LENGTH} caracteres.`,
  };
}

export function validateRegistrationInput({ name, email, province, password }) {
  if (name.trim().length < 2) return 'Introduz o nome completo.';
  if (!isValidEmail(email)) return 'Introduz o endereço de correio eletrónico válido.';
  if (!province.trim()) return 'Escolhe a tua província.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `A palavra-passe deve ter, pelo menos, ${MIN_PASSWORD_LENGTH} caracteres.`;
  }
  return null;
}

function authCode(error) {
  return String(error?.code ?? '').toLowerCase();
}

export function authErrorMessage(error, operation) {
  const code = authCode(error);
  const message = String(error?.message ?? '').toLowerCase();
  if (
    operation === 'google' &&
    (code === 'unsupported_provider' ||
      code === 'provider_disabled' ||
      /provider.*(disabled|not enabled)/.test(message) ||
      /unsupported provider/.test(message))
  ) {
    return 'O acesso com Google ainda não está activado na configuração Auth do Supabase.';
  }
  if (operation === 'signup' && ['email_exists', 'user_already_exists'].includes(code)) {
    return 'Este e-mail já está associado a uma conta.';
  }
  if (['weak_password', 'password_too_short'].includes(code)) {
    return `A palavra-passe não cumpre os requisitos definidos pelo serviço (mínimo de ${MIN_PASSWORD_LENGTH} caracteres).`;
  }
  if (operation === 'login' && ['email_not_confirmed', 'email_unconfirmed'].includes(code)) {
    return 'Confirma o endereço de correio eletrónico antes de iniciar sessão.';
  }
  if (
    ['callback', 'reset'].includes(operation) &&
    ['otp_expired', 'flow_state_expired', 'pkce_code_verifier_not_found', 'bad_code_verifier', 'invalid_grant'].includes(code)
  ) {
    return operation === 'reset'
      ? 'A ligação de recuperação expirou ou não é válida. Pede uma nova ligação.'
      : 'A ligação de autenticação expirou ou não é válida. Pede uma nova ligação.';
  }
  if (
    operation === 'login' &&
    ['invalid_credentials', 'invalid_login_credentials', 'user_not_found', 'invalid_grant'].includes(code)
  ) {
    return 'O e-mail ou a palavra-passe estão incorrectos.';
  }
  if (['session_expired', 'session_not_found', 'refresh_token_not_found'].includes(code)) {
    return 'A sessão expirou. Inicia sessão novamente.';
  }
  if (operation === 'signup') return 'Não foi possível criar a conta. Verifica os dados e tenta novamente.';
  if (operation === 'login') return 'Não foi possível iniciar sessão. Tenta novamente.';
  if (operation === 'recovery') return 'Não foi possível enviar a ligação de recuperação. Tenta novamente.';
  if (operation === 'callback') return 'Não foi possível concluir a autenticação. Abre novamente a ligação e tenta outra vez.';
  if (operation === 'reset') return 'Não foi possível actualizar a palavra-passe. A ligação pode ter expirado.';
  if (operation === 'logout') return 'Não foi possível terminar a sessão. Tenta novamente.';
  if (operation === 'google') return 'Não foi possível iniciar sessão com Google. Tenta novamente.';
  return 'A operação de autenticação não foi concluída. Tenta novamente.';
}

function throwIfError(error, operation) {
  if (!error) return;
  const normalized = new Error(authErrorMessage(error, operation));
  normalized.name = 'AuthFlowError';
  throw normalized;
}

export async function performSignIn(client, email, password) {
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  throwIfError(error, 'login');
  return { user: data.user, accessToken: data.session?.access_token ?? null };
}

export async function performGoogleOAuth(client, openAuthSession, redirectTo) {
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  throwIfError(error, 'google');
  if (!data?.url) {
    const missingUrl = new Error('Supabase Auth não devolveu a ligação OAuth do Google.');
    missingUrl.name = 'AuthFlowError';
    throw missingUrl;
  }

  const result = await openAuthSession(data.url, redirectTo);
  if (result?.type !== 'success' || !result.url) {
    return { user: null, cancelled: true };
  }

  const callbackUrl = new URL(result.url);
  const callbackParams = new URLSearchParams(callbackUrl.search);
  const fragmentParams = new URLSearchParams(callbackUrl.hash.replace(/^#/, ''));
  const getCallbackParam = (key) => fragmentParams.get(key) ?? callbackParams.get(key);
  const callbackError = getCallbackParam('error');
  if (callbackError === 'access_denied') return { user: null, cancelled: true };
  if (callbackError) {
    const authError = new Error('O Google não concluiu a autenticação.');
    authError.name = 'AuthFlowError';
    throw authError;
  }

  const callback = await performAuthCallback(client, result.url);
  return { user: callback.user, cancelled: false };
}

export async function performSignUp(client, email, password, metadata, emailRedirectTo) {
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: metadata, emailRedirectTo },
  });
  throwIfError(error, 'signup');
  const accessToken = data.session?.access_token ?? null;
  return { user: data.user, accessToken, pending: !accessToken };
}

export async function performPasswordRecovery(client, email, redirectTo) {
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
  throwIfError(error, 'recovery');
}

export async function performPasswordUpdate(client, password) {
  const { data, error } = await client.auth.updateUser({ password });
  throwIfError(error, 'reset');
  return data.user;
}

export async function performSignOut(client) {
  const { error } = await client.auth.signOut();
  throwIfError(error, 'logout');
}

export function parseAuthCallback(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const query = new URLSearchParams(url.search);
  const fragment = new URLSearchParams(url.hash.replace(/^#/, ''));
  const get = (name) => fragment.get(name) ?? query.get(name);
  const code = get('code');
  const accessToken = get('access_token');
  const refreshToken = get('refresh_token');
  if (!code && (!accessToken || !refreshToken)) return null;
  return { code, accessToken, refreshToken, type: get('type') };
}

export async function performAuthCallback(client, rawUrl, recovery = false) {
  const callback = parseAuthCallback(rawUrl);
  if (!callback) {
    const error = new Error('Ligação inválida ou expirada. Pede uma nova ligação de autenticação.');
    error.name = 'AuthFlowError';
    throw error;
  }
  const result = callback.code
    ? await client.auth.exchangeCodeForSession(callback.code)
    : await client.auth.setSession({
        access_token: callback.accessToken,
        refresh_token: callback.refreshToken,
      });
  throwIfError(result.error, recovery || callback.type === 'recovery' ? 'reset' : 'callback');
  return { user: result.data.user, type: callback.type };
}
