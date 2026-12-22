/**
 * Tokens visuais da referência Olondjila Atlas (page-reference/).
 *
 * Paleta, tipografia, espaçamentos e raios extraídos dos ficheiros HTML de
 * referência (início, entrar, explorar, identificar, perfil, configurações,
 * aprender). São a fonte de verdade para a reconstrução visual. As fontes
 * usam equivalentes nativos do sistema (serif para EB Garamond, sans-serif
 * para Lato) para evitar pedidos de rede, conforme AGENTS.md.
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const atlasColors = {
  // Primária
  ceruleanSky: '#1B6CA8',
  white: '#ffffff',
  lightPrimary: '#005387',
  // Ação
  vermilionAction: '#C24426',
  lightSecondary: '#AC3417',
  lightSecondaryContainer: '#FD6F4D',
  // Destaque suave
  ochreTracked: '#F6ECD1',
  // Fundo e superfícies
  galleryIvory: '#FAF9F5',
  lightBackground: '#F7F9FF',
  lightSurface: '#F7F9FF',
  lightSurfaceContainerLowest: '#FFFFFF',
  lightSurfaceContainerLow: '#ECF4FF',
  lightSurfaceContainer: '#E6EFFA',
  // Texto
  lightOnSurface: '#141C24',
  lightOnSurfaceVariant: '#414750',
  // Bordas
  lightOutline: '#717881',
  lightOutlineVariant: '#C0C7D1',
  // Estados
  lightError: '#BA1A1A',
  lightOnError: '#FFFFFF',
} as const;

export const atlasSpacing = {
  gutterXs: 4,
  gutterSm: 8,
  gutterMd: 12,
  gutterLg: 16,
  gutterXl: 24,
  cardPadding: 16,
  section: 28,
  pageMargin: 20,
  sm: 8,
  base: 16,
  minTouchTarget: 44,
} as const;

export const atlasRadii = {
  sm: 6,
  md: 10,
  default: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const atlasTypography = {
  family: {
    /** EB Garamond equivalente: títulos, nomes de espécies, números. */
    display: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      web: '"EB Garamond", Georgia, serif',
      default: 'serif',
    }) as TextStyle['fontFamily'],
    /** Lato equivalente: corpo, rótulos, interface. */
    body: Platform.select({
      ios: undefined,
      android: 'sans-serif',
      web: 'Lato, -apple-system, BlinkMacSystemFont, sans-serif',
      default: undefined,
    }) as TextStyle['fontFamily'],
    /** Monoespaçado: contrapartida de Red Hat Mono. */
    mono: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      web: '"Red Hat Mono", monospace',
      default: 'monospace',
    }) as TextStyle['fontFamily'],
  },
  size: {
    displayLg: 32,
    displayLgMobile: 32,
    headlineLg: 30,
    headlineMd: 24,
    headlineSm: 20,
    titleLg: 18,
    titleMd: 16,
    bodyLg: 16,
    bodyMd: 14,
    bodySm: 12,
    labelLg: 14,
    labelMd: 12,
    labelSm: 12,
    monoMd: 13,
  },
  lineHeight: {
    displayLg: 36,
    headlineLg: 36,
    headlineMd: 30,
    headlineSm: 26,
    titleLg: 24,
    titleMd: 22,
    bodyLg: 24,
    bodyMd: 20,
    bodySm: 16,
    labelLg: 20,
    labelMd: 16,
    labelSm: 14,
    monoMd: 18,
  },
  weight: {
    regular: '400' as TextStyle['fontWeight'],
    medium: '500' as TextStyle['fontWeight'],
    semibold: '600' as TextStyle['fontWeight'],
    bold: '700' as TextStyle['fontWeight'],
  },
  tracking: {
    tight: -0.5,
    snug: -0.25,
    normal: 0,
    wide: 0.8,
    wider: 1.4,
    widest: 2.2,
  },
} as const;

export const atlasShadows: Record<'sm' | 'md', ViewStyle> = {
  sm: {
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
};

export const atlasMotion = {
  pressedScale: 0.975,
  duration: {
    stateChange: 120,
    cardLift: 240,
    imageZoom: 380,
  },
  easing: {
    stateChange: 'cubic-bezier(0.2, 0, 0, 1)',
    cardLift: 'cubic-bezier(0.22, 1, 0.36, 1)',
    imageZoom: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;
