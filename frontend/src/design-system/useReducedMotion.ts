import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REDUCED_MOTION_STORAGE_KEY = '@olondjila:reduce-motion';

export type MotionPreference = 'system' | 'reduce' | 'allow';

type ReducedMotionContextValue = {
  /** Preferência explícita do utilizador ou seguimento do sistema. */
  preference: MotionPreference;
  /** Preferência efectiva do sistema operativo. */
  systemReduced: boolean;
  /** Valor final aplicado a todas as animações da app. */
  reduced: boolean;
  setPreference: (next: MotionPreference) => Promise<void>;
};

const ReducedMotionContext = createContext<ReducedMotionContextValue | null>(null);

function buildValue(preference: MotionPreference, systemReduced: boolean, setPreference: (next: MotionPreference) => Promise<void>): ReducedMotionContextValue {
  return {
    preference,
    systemReduced,
    reduced: preference === 'reduce' || (preference === 'system' && systemReduced),
    setPreference,
  };
}

/**
 * Lê a preferência de movimento reduzido do sistema operativo e persiste a
 * escolha explícita do utilizador (ativar ou desativar animações). A opção
 * vive no design system para que qualquer componente-base a possa consultar
 * sem criar dependências circulares.
 */
export function ReducedMotionProvider({ children }: { children: React.ReactNode }) {
  const [systemReduced, setSystemReduced] = useState(false);
  const [preference, setPreferenceState] = useState<MotionPreference>('system');

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReduced(enabled);
      })
      .catch(() => {
        // Sem informação do sistema: mantém a animação curta por omissão.
      });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setSystemReduced(enabled);
    });
    AsyncStorage.getItem(REDUCED_MOTION_STORAGE_KEY)
      .then((stored) => {
        if (mounted && (stored === 'reduce' || stored === 'allow' || stored === 'system')) {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        // Sem persistência: segue o sistema.
      });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const setPreference = useCallback(async (next: MotionPreference) => {
    setPreferenceState(next);
    try {
      await AsyncStorage.setItem(REDUCED_MOTION_STORAGE_KEY, next);
    } catch {
      // Persistência falhou: o estado desta sessão continua válido.
    }
  }, []);

  const value = useMemo(
    () => buildValue(preference, systemReduced, setPreference),
    [preference, systemReduced, setPreference],
  );

  return createElement(ReducedMotionContext.Provider, { value }, children);
}

function useSystemReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduced(enabled);
      })
      .catch(() => {
        // Mantém a animação curta por omissão.
      });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduced(enabled);
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}

/** Devolve true quando as animações devem ser reduzidas ou desligadas. */
export function useReducedMotion(): boolean {
  const context = useContext(ReducedMotionContext);
  const systemReduced = useSystemReducedMotion();
  if (context) return context.reduced;
  return systemReduced;
}

/** Preferência completa (usada no ecrã de Configurações). Requer o provider na raiz. */
export function useMotionPreference(): ReducedMotionContextValue {
  const context = useContext(ReducedMotionContext);
  if (!context) {
    throw new Error('ReducedMotionProvider is missing from the root layout.');
  }
  return context;
}
