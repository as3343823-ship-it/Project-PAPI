import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Lê a preferência de movimento reduzido do sistema e acompanha alterações.
 * Vive no design system para que os componentes-base possam respeitá-la sem
 * criar dependências circulares com os componentes de domínio.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduced(enabled);
      })
      .catch(() => {
        // Sem informação do sistema: mantém a animação curta por omissão.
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
