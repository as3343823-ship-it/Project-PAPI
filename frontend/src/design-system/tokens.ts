import { Easing, Platform, type TextStyle, type ViewStyle } from 'react-native';

/**
 * Paleta Campo vivo, derivada do projecto de referência Olondjila-App.
 *
 * Direcção actual: guia de campo editorial. O verde profundo e o marfim
 * continuam a ser a base; o latão substitui o âmbar saturado em micro-labels
 * e o papel ganha camadas mais quentes para separar superfícies sem recorrer
 * a sombras pesadas.
 */
export const colors = {
  forest: '#0f2e22',
  forestRaised: '#1d4a39',
  forestDeep: '#081c15',
  moss: '#6d8a4d',
  sage: '#dfe8d1',
  sageDeep: '#c9d8b7',
  background: '#f8f3e8',
  surface: '#fffcf5',
  surfaceSubtle: '#f1e9da',
  surfaceWarm: '#efe2c9',
  sand: '#e4d3b4',
  border: 'rgba(43,54,40,0.12)',
  borderStrong: 'rgba(43,54,40,0.22)',
  gold: '#b9893e',
  amber: '#d9a24a',
  amberLight: '#f0ce8e',
  terra: '#9c4f38',
  danger: '#8f2f23',
  dangerSurface: '#f8e7e1',
  ink: '#17211b',
  /** 5.6:1 against background, meeting WCAG AA for normal text. */
  textSecondary: '#5d665b',
  teal: '#3f8793',
  linkText: '#14578c',
  infoText: '#245b63',
  infoSurface: '#e3efed',
  white: '#ffffff',
  focus: '#1d4a39',
  disabledSurface: '#e9e2d5',
  disabledText: '#6c7067',
  /** Novos papéis editoriais. */
  paper: '#fbf6ec',
  paperDeep: '#f2e8d6',
  brass: '#a97b35',
  brassLight: '#e8c58b',
  forestMist: 'rgba(15,46,34,0.06)',
  glass: 'rgba(255,255,255,0.10)',
  /** Papéis semânticos: garantem pares de contraste AA nos dois temas. */
  primary: '#0f2e22',
  onPrimary: '#fffcf5',
  accentText: '#7a5620',
  accentFill: '#7a5620',
  onAccentFill: '#ffffff',
  dangerFill: '#8f2f23',
  onDanger: '#ffffff',
  successFg: '#29452e',
  successBg: '#dfe8d1',
  scrim: 'rgba(5, 18, 12, 0.55)',
  onImage: '#fbf6ec',
  overlayStrong: 'rgba(5, 14, 10, 0.72)',
} as const;

/** Compatibilidade para migração segura dos ecrãs existentes em screens.tsx. */
export const legacyColors = {
  forest: colors.forest,
  forest2: colors.forestRaised,
  forest3: colors.forestDeep,
  moss: colors.moss,
  ivory: colors.background,
  surface: colors.surface,
  surface2: colors.surfaceSubtle,
  sand: colors.sand,
  gold: colors.gold,
  amber: colors.amber,
  terra: colors.terra,
  red: colors.danger,
  ink: colors.ink,
  muted: colors.textSecondary,
  line: colors.border,
  teal: colors.teal,
} as const;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  giant: 64,
} as const;

export const typography = {
  family: {
    /** Usa a família sans-serif nativa de cada plataforma; sem pedidos de rede. */
    ui: undefined as TextStyle['fontFamily'],
    /** Serifada editorial nativa: títulos, nomes de espécies e números. */
    display: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      web: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
      default: 'serif',
    }) as TextStyle['fontFamily'],
    editorial: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      web: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
      default: 'serif',
    }) as TextStyle['fontFamily'],
  },
  size: {
    hero: 42,
    display: 36,
    displaySmall: 32,
    title: 28,
    titleSmall: 26,
    heading: 23,
    subheading: 18,
    body: 16,
    bodySmall: 14,
    label: 13,
    caption: 12,
    micro: 11,
    overline: 10,
  },
  lineHeight: {
    hero: 46,
    display: 42,
    displaySmall: 38,
    title: 34,
    titleSmall: 32,
    heading: 29,
    subheading: 24,
    body: 24,
    bodySmall: 20,
    label: 18,
    caption: 17,
    micro: 15,
  },
  weight: {
    regular: '400' as TextStyle['fontWeight'],
    medium: '500' as TextStyle['fontWeight'],
    semibold: '600' as TextStyle['fontWeight'],
    bold: '700' as TextStyle['fontWeight'],
    heavy: '800' as TextStyle['fontWeight'],
  },
  tracking: {
    tight: -0.8,
    snug: -0.35,
    normal: 0,
    wide: 0.8,
    wider: 1.4,
    widest: 2.2,
  },
} as const;

export const radii = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  card: 22,
  hero: 30,
  pill: 999,
} as const;

export const dimensions = {
  minTouchTarget: 44,
  controlHeight: 52,
  fieldHeight: 56,
  iconButton: 44,
  bottomNavigation: 70,
  screenGutter: 20,
  contentMaxWidth: 640,
  cardImageHeight: 142,
} as const;

/** Tamanhos de ícone. Todos os ícones interactivos vivem dentro de alvos ≥44 px. */
export const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const shadows: Record<'sm' | 'md' | 'lg', ViewStyle> = {
  sm: {
    shadowColor: '#10221a',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  md: {
    shadowColor: '#10221a',
    shadowOpacity: 0.11,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 9 },
    elevation: 4,
  },
  lg: {
    shadowColor: '#08130e',
    shadowOpacity: 0.22,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
};

/**
 * Escala de movimento alinhada com as regras do transitions-polish:
 * entradas/saídas com ease-out forte, deslocamentos curtos e sem bounce em
 * superfícies de navegação. As durações são curtas por omissão; a folha de
 * filtros é a única superfície que pode chegar aos 340 ms.
 */
export const motion = {
  duration: {
    micro: 120,
    fast: 180,
    standard: 240,
    panel: 340,
    emphasis: 480,
  },
  distance: {
    subtle: 4,
    enter: 8,
    panel: 20,
  },
  easing: {
    /** cubic-bezier(0.23, 1, 0.32, 1) — entradas e saídas. */
    out: Easing.bezier(0.23, 1, 0.32, 1),
    /** cubic-bezier(0.77, 0, 0.175, 1) — movimento em ecrã. */
    inOut: Easing.bezier(0.77, 0, 0.175, 1),
    /** cubic-bezier(0.32, 0.72, 0, 1) — folhas e gavetas. */
    drawer: Easing.bezier(0.32, 0.72, 0, 1),
  },
  spring: {
    press: { damping: 24, stiffness: 320, mass: 0.8 },
    release: { damping: 18, stiffness: 240, mass: 0.8 },
    sheet: { damping: 26, stiffness: 260, mass: 0.9 },
    tab: { damping: 22, stiffness: 220, mass: 0.9 },
  },
  pressedOpacity: 0.9,
  disabledOpacity: 0.48,
  pressedScale: 0.975,
} as const;

export const contrast = {
  normalTextMin: 4.5,
  largeTextMin: 3,
  meaningfulGraphicMin: 3,
} as const;

/**
 * Paleta para o tema escuro. Mantém a identidade (verde-floresta, marfim,
 * latão, terracota) e inverte as superfícies: fundo escuro, superfície de
 * cartão quase preta-verde e texto em marfim quente. Os tons de destaque
 * (latão/âmbar) são preservados para foco, estados e realces.
 */
export const darkColors = {
  background: '#0b1610',
  surface: '#12241c',
  surfaceSubtle: '#173026',
  surfaceWarm: '#1c2e24',
  sand: '#2a3a30',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',
  paper: '#172a22',
  paperDeep: '#0f1f18',
  ink: '#eef4ee',
  textSecondary: '#b9c6ad',
  muted: '#8f9e8e',
  disabledSurface: '#1f3229',
  disabledText: '#5e6b5f',
  focus: '#f0ce8e',
  glass: 'rgba(255, 255, 255, 0.06)',
  forestMist: 'rgba(109, 138, 77, 0.04)',
  // Cores de marca adaptadas para fundo escuro (visíveis sobre #0b1610).
  forest: '#4a9e68',
  forestRaised: '#5fb378',
  forestDeep: '#081c15',
  moss: '#8fb974',
  sage: '#dfe8d1',
  sageDeep: '#c9d8b7',
  gold: '#c9a24a',
  amber: '#e8c58b',
  amberLight: '#f0ce8e',
  terra: '#c97b55',
  danger: '#e08a7a',
  dangerSurface: '#2c1a18',
  teal: '#6fb0bc',
  linkText: '#9bcaff',
  infoText: '#8fc9d4',
  infoSurface: '#1c3a3c',
  white: '#ffffff',
  brass: '#d4a55a',
  brassLight: '#e8c58b',
  /** Papéis semânticos no Observatório (escuro). */
  primary: '#e8c58b',
  onPrimary: '#0b1610',
  accentText: '#e8c58b',
  accentFill: '#e8c58b',
  onAccentFill: '#0b1610',
  dangerFill: '#e08a7a',
  onDanger: '#0b1610',
  successFg: '#d7eedd',
  successBg: '#1f3a2b',
  scrim: 'rgba(4, 12, 8, 0.62)',
  onImage: '#fbf6ec',
  overlayStrong: 'rgba(4, 12, 8, 0.78)',
} as const;

export type ColorScheme = 'light' | 'dark';

/**
 * Devolve o conjunto de cores semânticas para o esquema de tema activo.
 * Em modo escuro, `darkColors` sobrepõe as cores de base; chaves ausentes
 * fazem fallback para a paleta clara. É a fonte única de cores para os
 * componentes-base, evitando literais de cor espalhados pelos ecrãs.
 */
export function themeColors(scheme: ColorScheme) {
  if (scheme === 'dark') {
    return { ...colors, ...darkColors };
  }
  return colors;
}

/**
 * Escala de texto maior persistida. O corpo nunca fica abaixo de 14 px nem
 * os metadados essenciais abaixo de 12 px; micro-rótulos maiúsculos podem
 * ficar entre 10 e 10,5 px.
 */
export const textScales = {
  normal: 1,
  large: 1.25,
  larger: 1.5,
} as const;

export type TextScaleKey = keyof typeof textScales;

/**
 * Cores de interação (sucesso, aviso, perigo, informação, neutro) adaptadas
 * ao esquema de tema activo. Recebe as cores do tema para evitar literais
 * fixos que ficariam ilegíveis em modo escuro.
 */
export function interactionColorsBase(c: ReturnType<typeof themeColors>) {
  return {
    success: { foreground: c.successFg, background: c.successBg },
    warning: { foreground: c.forestDeep, background: c.amberLight },
    danger: { foreground: c.danger, background: c.dangerSurface },
    info: { foreground: c.infoText, background: c.infoSurface },
    neutral: { foreground: c.textSecondary, background: c.surfaceSubtle },
  };
}

export type ThemePalette = ReturnType<typeof themeColors>;

/** Compatibilidade: cores de interação no tema claro (valor por omissão). */
export const interactionColors = interactionColorsBase(colors);
