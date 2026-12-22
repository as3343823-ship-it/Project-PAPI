import { AppState, Platform } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { router } from 'expo-router';
import type { User } from '@supabase/supabase-js';
import {
  AuthServiceError,
  completeAuthCallback as consumeAuthCallback,
  completePasswordReset as updatePassword,
  getSupabaseClient,
  getSupabaseSession,
  isSupabaseConfigured,
  resetPasswordForEmail,
  signInWithPassword,
  signInWithGoogle as supabaseSignInWithGoogle,
  signOut as supabaseSignOut,
  signUp as supabaseSignUp,
} from '../services/auth';

export type AppAuthStatus = 'loading' | 'signed_in' | 'signed_out' | 'unavailable' | 'error';

export type AppAuthContextValue = {
  status: AppAuthStatus;
  user: User | null;
  isPasswordRecovery: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User | null; accessToken: string | null }>;
  signInWithGoogle: () => Promise<{ user: User | null; cancelled: boolean; redirecting?: boolean }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    province: string,
  ) => Promise<{ user: User | null; pending: boolean; accessToken: string | null }>;
  resetPassword: (email: string) => Promise<void>;
  handleAuthCallback: (url: string, recovery?: boolean) => Promise<void>;
  completePasswordReset: (password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AppAuthContext = createContext<AppAuthContextValue | null>(null);

export function AppAuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AppAuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setUser(null);
      setStatus('unavailable');
      return;
    }
    try {
      const session = await getSupabaseSession();
      setUser(session?.user ?? null);
      setStatus(session ? 'signed_in' : 'signed_out');
    } catch {
      // A transient storage/network error must not erase a session already in memory.
      setStatus((current) => (current === 'signed_in' ? current : 'error'));
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth indisponível sem configuração do proprietário.
      setUser(null);
      setStatus('unavailable');
      return () => {
        active = false;
      };
    }

    const supabase = getSupabaseClient();
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsPasswordRecovery(false);
        setStatus('signed_out');
        return;
      }
      if (event === 'PASSWORD_RECOVERY') setIsPasswordRecovery(true);
      if (event === 'USER_UPDATED') setIsPasswordRecovery(false);
      if (session?.user) {
        setUser(session.user);
        setStatus('signed_in');
      } else if (event === 'INITIAL_SESSION') {
        setUser(null);
        setStatus('signed_out');
      }
    });

    const updateAutoRefresh = (nextState: string) => {
      if (nextState === 'active') void supabase.auth.startAutoRefresh();
      else void supabase.auth.stopAutoRefresh();
    };
    const appStateSubscription = Platform.OS === 'web'
      ? null
      : AppState.addEventListener('change', updateAutoRefresh);
    if (Platform.OS !== 'web') updateAutoRefresh(AppState.currentState ?? 'unknown');
    void refresh();

    return () => {
      active = false;
      appStateSubscription?.remove();
      if (Platform.OS !== 'web') void supabase.auth.stopAutoRefresh();
      data.subscription.unsubscribe();
    };
  }, [refresh]);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await signInWithPassword(email, password);
    router.replace('/');
    return result;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await supabaseSignInWithGoogle();
    if (result.user) {
      setUser(result.user);
      setStatus('signed_in');
      router.replace('/');
    }
    return result;
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string, province: string) => {
      const result = await supabaseSignUp(email, password, fullName, province);
      if (!result.pending) router.replace('/');
      return result;
    },
    [],
  );

  const resetPassword = useCallback(async (email: string) => {
    await resetPasswordForEmail(email);
  }, []);

  const handleAuthCallback = useCallback(async (url: string, recovery = false) => {
    const result = await consumeAuthCallback(url, recovery);
    setUser(result.user);
    setStatus(result.user ? 'signed_in' : 'signed_out');
    setIsPasswordRecovery(recovery || result.type === 'recovery');
  }, []);

  const completePasswordReset = useCallback(async (password: string) => {
    if (!isPasswordRecovery) {
      throw new AuthServiceError('Abre a ligação de recuperação enviada por e-mail antes de alterar a palavra-passe.');
    }
    const updatedUser = await updatePassword(password);
    setUser(updatedUser);
    setIsPasswordRecovery(false);
  }, [isPasswordRecovery]);

  const signOut = useCallback(async () => {
    await supabaseSignOut();
    setUser(null);
    setIsPasswordRecovery(false);
    setStatus('signed_out');
    router.replace('/login');
  }, []);

  const value: AppAuthContextValue = {
    status,
    user,
    isPasswordRecovery,
    signIn,
    signInWithGoogle,
    signUp,
    resetPassword,
    handleAuthCallback,
    completePasswordReset,
    signOut,
    refresh,
  };
  return <AppAuthContext.Provider value={value}>{children}</AppAuthContext.Provider>;
}

export function useAppAuth(): AppAuthContextValue {
  const context = useContext(AppAuthContext);
  if (!context) throw new Error('AppAuthProvider is missing from the root layout.');
  return context;
}
