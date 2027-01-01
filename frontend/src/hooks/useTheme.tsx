import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { savePreferences, fetchPreferences } from '../services/userData';
import { useAppAuth } from '../providers/AppAuthProvider';
import { ColorScheme } from '../design-system/tokens';

const THEME_STORAGE_KEY = '@olondjila:theme';

type ThemeContextValue = {
  scheme: ColorScheme;
  setScheme: (next: ColorScheme) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Preferência de tema (claro/escuro). Lê a escolha do sistema como ponto de
 * partida, aplica a escolha guardada no dispositivo e sincroniza com a API
 * quando existe sessão iniciada. Nunca expõe segredos nem credenciais.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAppAuth();
  // Direção B — Observatório: tema escuro profundo como identidade por
  // omissão. Só uma escolha guardada explicitamente pelo utilizador sobrepõe.
  const systemScheme: ColorScheme = 'dark';
  const [scheme, setSchemeState] = useState<ColorScheme>(systemScheme);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      let next: ColorScheme = 'dark';
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') {
          next = stored;
        } else if (status === 'signed_in') {
          const prefs = await fetchPreferences();
          if (prefs.theme_dark === true) next = 'dark';
        }
      } catch {
        // Sem persistência: mantém o tema escuro da identidade.
      }
      if (mounted) {
        setSchemeState(next);
        setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [status, systemScheme]);

  const setScheme = useCallback(async (next: ColorScheme) => {
    setSchemeState(next);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, next);
      if (status === 'signed_in') {
        void savePreferences({ theme_dark: next === 'dark' });
      }
    } catch {
      // Persistência falhou: o estado local continua válido nesta sessão.
    }
  }, [status]);

  if (!hydrated) return null;

  return (
    <ThemeContext.Provider value={{ scheme, setScheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('ThemeProvider is missing from the root layout.');
  return context;
}
