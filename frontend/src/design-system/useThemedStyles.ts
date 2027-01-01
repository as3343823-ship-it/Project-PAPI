import { useMemo } from 'react';
import { useTheme } from '../hooks/useTheme';
import { themeColors, type ColorScheme, type ThemePalette } from './tokens';

/**
 * Constrói folhas de estilo dependentes do tema activo. A fábrica deve ser
 * uma função estável (definida fora do componente) para que os estilos só
 * sejam recalculados quando o esquema claro/escuro muda.
 */
export function useThemedStyles<T>(factory: (c: ThemePalette) => T): {
  c: ThemePalette;
  scheme: ColorScheme;
  styles: T;
} {
  const { scheme } = useTheme();
  const c = useMemo(() => themeColors(scheme), [scheme]);
  const styles = useMemo(() => factory(c), [c, factory]);
  return { c, scheme, styles };
}

/** Apenas a paleta semântica do tema activo (para ícones e props inline). */
export function useThemePalette(): ThemePalette {
  const { scheme } = useTheme();
  return useMemo(() => themeColors(scheme), [scheme]);
}
