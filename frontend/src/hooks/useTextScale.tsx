import { createContext, useContext, useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { textScales, type TextScaleKey } from '../design-system/tokens';

const TEXT_SCALE_STORAGE_KEY = '@olondjila:text-scale';

type TextScaleContextValue = {
  scale: number;
  key: TextScaleKey;
  setScale: (next: TextScaleKey) => Promise<void>;
  scaled: (size: number, lineHeight?: number) => {
    fontSize: number;
    lineHeight: number;
  };
};

const TextScaleContext = createContext<TextScaleContextValue | null>(null);

export function TextScaleProvider({ children }: { children: React.ReactNode }) {
  const [key, setKeyState] = useState<TextScaleKey>('normal');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(TEXT_SCALE_STORAGE_KEY);
        if (mounted && (stored === 'normal' || stored === 'large' || stored === 'larger')) {
          setKeyState(stored);
        }
      } catch {
        // Sem persistência: mantém a escala normal.
      } finally {
        if (mounted) {
          setHydrated(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const setScale = useCallback(async (next: TextScaleKey) => {
    setKeyState(next);
    try {
      await AsyncStorage.setItem(TEXT_SCALE_STORAGE_KEY, next);
    } catch {
      // Persistência falhou: o estado local continua válido nesta sessão.
    }
  }, []);

  const scale = textScales[key];
  const scaled = useCallback(
    (size: number, lineHeight?: number) => ({
      fontSize: Math.round(size * scale * 10) / 10,
      lineHeight: Math.round(((lineHeight ?? size * 1.4) * scale) * 10) / 10,
    }),
    [scale],
  );

  if (!hydrated) return null;

  return (
    <TextScaleContext.Provider value={{ scale, key, setScale, scaled }}>
      {children}
    </TextScaleContext.Provider>
  );
}

export function useTextScale(): TextScaleContextValue {
  const context = useContext(TextScaleContext);
  if (!context) throw new Error('TextScaleProvider is missing from the root layout.');
  return context;
}
