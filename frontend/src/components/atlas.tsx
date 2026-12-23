/**
 * Componentes base da unidade visual Olondjila.
 *
 * Tudo é construído com React Native/Expo, sem DOM/CSS/Tailwind. As cores vêm
 * sempre dos tokens semânticos do tema activo (claro/escuro), as áreas de toque
 * têm pelo menos 44 px e todas as animações respeitam a preferência de reduzir
 * movimento.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  dimensions,
  iconSizes,
  motion,
  radii,
  spacing,
  typography,
  type ThemePalette,
} from '../design-system/tokens';
import { useReducedMotion } from '../design-system/useReducedMotion';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import { useTextScale } from '../hooks/useTextScale';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* ---------------------------------------------------------------- movimento táctil */

function usePressScale(scaleTo: number = motion.pressedScale) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));

  const onPressIn = useCallback(() => {
    if (reduced) return;
    Animated.spring(scale, {
      toValue: scaleTo,
      useNativeDriver: true,
      ...motion.spring.press,
    }).start();
  }, [reduced, scale, scaleTo]);

  const onPressOut = useCallback(() => {
    if (reduced) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      ...motion.spring.release,
    }).start();
  }, [reduced, scale]);

  return { scale, onPressIn, onPressOut };
}

/* ---------------------------------------------------------------- rotas dos separadores */

export type AtlasTabKey = 'inicio' | 'explorar' | 'identificar' | 'aprender' | 'perfil';

const TAB_ROUTES: Record<AtlasTabKey, string> = {
  inicio: '/',
  explorar: '/explorar',
  identificar: '/identificar',
  aprender: '/aprender',
  perfil: '/perfil',
};

const TABS: {
  key: AtlasTabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'inicio', label: 'Início', icon: 'home-outline', activeIcon: 'home' },
  { key: 'explorar', label: 'Explorar', icon: 'compass-outline', activeIcon: 'compass' },
  { key: 'identificar', label: 'Identificar', icon: 'camera-outline', activeIcon: 'camera' },
  { key: 'aprender', label: 'Aprender', icon: 'book-outline', activeIcon: 'book' },
  { key: 'perfil', label: 'Perfil', icon: 'person-outline', activeIcon: 'person' },
];

const AUTH_ROUTE_PREFIXES = [
  '/login',
  '/registo',
  '/recuperar',
  '/redefinir-palavra-passe',
  '/auth',
];

function isAuthOrAdminRoute(pathname: string): boolean {
  if (pathname.startsWith('/admin')) return true;
  return AUTH_ROUTE_PREFIXES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function activeTabForPath(pathname: string): AtlasTabKey | null {
  if (pathname === '/' || pathname === '/index') return 'inicio';
  if (pathname.startsWith('/explorar')) return 'explorar';
  if (pathname.startsWith('/identificar')) return 'identificar';
  if (pathname.startsWith('/aprender') || pathname.startsWith('/jogos') || pathname.startsWith('/ficha-ave')) {
    return 'aprender';
  }
  if (
    pathname.startsWith('/perfil') ||
    pathname.startsWith('/configuracoes') ||
    pathname.startsWith('/favoritos')
  ) {
    return 'perfil';
  }
  return null;
}

/* ---------------------------------------------------------------- tema */

function atlasPalette(c: ThemePalette) {
  return {
    accent: c.accentText,
    accentFill: c.accentFill,
    onAccentFill: c.onAccentFill,
    background: c.background,
    surface: c.surface,
    surfaceSubtle: c.surfaceSubtle,
    surfaceWarm: c.surfaceWarm,
    border: c.border,
    borderStrong: c.borderStrong,
    ink: c.ink,
    secondary: c.textSecondary,
    primary: c.primary,
    onPrimary: c.onPrimary,
    danger: c.danger,
    dangerFill: c.dangerFill,
    onDanger: c.onDanger,
    dangerSurface: c.dangerSurface,
    infoText: c.infoText,
    infoSurface: c.infoSurface,
    onImage: c.onImage,
    overlayStrong: c.overlayStrong,
    scrim: c.scrim,
  };
}

export type AtlasPalette = ReturnType<typeof atlasPalette>;

function useAtlasTheme() {
  const { c, styles, scheme } = useThemedStyles(createStyles);
  const ac = useMemo(() => atlasPalette(c), [c]);
  return { ac, c, scheme, styles };
}

/* ---------------------------------------------------------------- container de ecrã */

export type AtlasScreenProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Por omissão o conteúdo principal é rolável, essencial em ecrãs de 360 px. */
  scroll?: boolean;
  /** Mostrar a navegação inferior de 5 separadores. */
  showNav?: boolean;
  /** Conteúdo flutuante (toasts, avisos) por cima do ecrã, fora da área de scroll. */
  overlay?: React.ReactNode;
};

export function AtlasScreen({
  children,
  style,
  contentContainerStyle,
  scroll = true,
  showNav,
  overlay,
}: AtlasScreenProps) {
  const { c, styles } = useAtlasTheme();
  const pathname = usePathname() ?? '';
  const navVisible = showNav ?? !isAuthOrAdminRoute(pathname);
  const active = activeTabForPath(pathname);

  const body = scroll ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.screenContent, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenBody, contentContainerStyle]}>{children}</View>
  );

  return (
    <SafeAreaView
      edges={navVisible ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']}
      style={[styles.screen, { backgroundColor: c.background }, style]}
    >
      {body}
      {navVisible ? (
        <AtlasBottomNav
          active={active}
          onTabPress={(key) => {
            const target = TAB_ROUTES[key];
            if (pathname !== target) router.replace(target);
          }}
        />
      ) : null}
      {overlay}
    </SafeAreaView>
  );
}

/** Compatibilidade com o painel administrativo e o ecrã de autenticação. */
export function AppFrame({
  children,
  showNav = true,
  scroll = true,
}: {
  children: React.ReactNode;
  showNav?: boolean;
  scene?: string;
  scroll?: boolean;
}) {
  return (
    <AtlasScreen showNav={showNav} scroll={scroll}>
      {children}
    </AtlasScreen>
  );
}

export function MainScroll({
  children,
  contentContainerStyle,
}: {
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
}) {
  const c = useThemePalette();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

/* ---------------------------------------------------------------- cabeçalho */

export type AtlasHeaderProps = {
  overline?: string;
  title: string;
  right?: React.ReactNode;
  left?: React.ReactNode;
  subtitle?: React.ReactNode;
  subtitleItalic?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AtlasHeader({
  overline,
  title,
  right,
  left,
  subtitle,
  subtitleItalic = false,
  style,
}: AtlasHeaderProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        {left ? <View style={styles.headerLeft}>{left}</View> : null}
        <View style={styles.headerBrand}>
          {overline ? (
            <Text style={[styles.overline, { color: c.accentText }]}>{overline}</Text>
          ) : null}
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: c.ink }, scaled(30, 36)]}
          >
            {title}
          </Text>
        </View>
        {right ? <View style={styles.headerRight}>{right}</View> : null}
      </View>
      {subtitle ? (
        <Text
          style={[
            styles.subtitle,
            { color: c.textSecondary },
            subtitleItalic && styles.subtitleItalic,
            scaled(14, 21),
          ]}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export type AtlasIconButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  accessibilityLabel: string;
  onPress: () => void;
  tone?: 'default' | 'accent' | 'ghost';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AtlasIconButton({
  icon,
  accessibilityLabel,
  onPress,
  tone = 'default',
  disabled = false,
  style,
}: AtlasIconButtonProps) {
  const { c, styles } = useAtlasTheme();
  const { scale, onPressIn, onPressOut } = usePressScale(0.94);
  const iconColor = tone === 'accent' ? c.accentText : c.ink;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      hitSlop={4}
      style={[
        styles.iconButton,
        tone === 'default' && { backgroundColor: c.surfaceSubtle, borderColor: c.border },
        tone === 'ghost' && styles.iconButtonGhost,
        disabled && styles.disabled,
        { transform: [{ scale }] },
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSizes.md} color={iconColor} />
    </AnimatedPressable>
  );
}

/* ---------------------------------------------------------------- botão */

export type AtlasButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  leadingIcon?: keyof typeof Ionicons.glyphMap;
  trailingIcon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

export function AtlasButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leading,
  trailing,
  leadingIcon,
  trailingIcon,
  style,
  accessibilityLabel,
}: AtlasButtonProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  const { scale, onPressIn, onPressOut } = usePressScale(0.975);

  const labelColor =
    variant === 'primary'
      ? c.onPrimary
      : variant === 'danger'
        ? c.onDanger
        : variant === 'outline'
          ? c.primary
          : c.ink;

  const decoration = (
    <>
      {leading ??
        (leadingIcon ? <Ionicons name={leadingIcon} size={iconSizes.md} color={labelColor} /> : null)}
    </>
  );
  const tail =
    trailing ??
    (trailingIcon ? <Ionicons name={trailingIcon} size={iconSizes.md} color={labelColor} /> : null);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        styles.button,
        variant === 'primary' && { backgroundColor: c.primary, borderColor: c.primary },
        variant === 'secondary' && { backgroundColor: c.surface, borderColor: c.borderStrong },
        variant === 'outline' && { backgroundColor: 'transparent', borderColor: c.primary },
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && { backgroundColor: c.dangerFill, borderColor: c.dangerFill },
        (disabled || loading) && styles.disabled,
        { transform: [{ scale }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <>
          {decoration}
          <Text style={[styles.buttonLabel, { color: labelColor }, scaled(15, 20)]}>{label}</Text>
          {tail}
        </>
      )}
    </AnimatedPressable>
  );
}

/* ---------------------------------------------------------------- campos */

export type AtlasTextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  error?: string | null;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AtlasTextField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType,
  error,
  leading,
  trailing,
  autoFocus,
  style,
}: AtlasTextFieldProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  return (
    <View style={[styles.field, style]}>
      <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: c.surface, borderColor: focused ? c.accentText : c.borderStrong },
          focused && styles.inputFocused,
          hasError && { borderColor: c.danger },
        ]}
      >
        {leading}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoFocus={autoFocus}
          autoCapitalize={secureTextEntry || keyboardType === 'email-address' ? 'none' : 'sentences'}
          placeholderTextColor={c.textSecondary}
          accessibilityLabel={label}
          style={[styles.input, { color: c.ink }, scaled(15, 21)]}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {trailing}
      </View>
      {hasError ? (
        <Text style={[styles.errorText, { color: c.danger }, scaled(12, 17)]}>{error}</Text>
      ) : null}
    </View>
  );
}

export type AtlasSearchbarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel: string;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function AtlasSearchbar({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  onSubmit,
  style,
}: AtlasSearchbarProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  return (
    <View style={[styles.searchbar, { backgroundColor: c.surface, borderColor: c.borderStrong }, style]}>
      <Ionicons name="search-outline" size={iconSizes.md} color={c.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'Pesquisar'}
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={c.textSecondary}
        style={[styles.searchInput, { color: c.ink }, scaled(15, 21)]}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCorrect={false}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Limpar pesquisa"
          hitSlop={4}
          style={styles.clearButton}
        >
          <Ionicons name="close-circle" size={iconSizes.md} color={c.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- cartão de espécie */

export type AtlasSpeciesCardProps = {
  imageSource?: ImageSourcePropType | { uri: string } | string | null;
  imageCredit?: string;
  badge?: string;
  name: string;
  scientific: string;
  description?: string;
  status?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

function resolveImageSource(
  source: AtlasSpeciesCardProps['imageSource'],
): ImageSourcePropType | null {
  if (!source) return null;
  if (typeof source === 'string') {
    const uri = source.trim();
    return uri ? { uri } : null;
  }
  if (typeof source === 'object' && 'uri' in source) {
    const uri = (source as { uri?: string }).uri?.trim();
    return uri ? (source as ImageSourcePropType) : null;
  }
  return source;
}

export function AtlasSpeciesCard({
  imageSource,
  imageCredit,
  badge,
  name,
  scientific,
  description,
  status,
  onPress,
  style,
}: AtlasSpeciesCardProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  const resolvedSource = resolveImageSource(imageSource);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ficha de ${name} (${scientific})`}
      style={({ pressed }) => [
        styles.speciesCard,
        { backgroundColor: c.surface, borderColor: c.border },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.speciesImageWrap, { backgroundColor: c.surfaceWarm }]}>
        {resolvedSource ? (
          <Image source={resolvedSource} style={styles.speciesImage} resizeMode="cover" />
        ) : (
          <View style={styles.speciesPlaceholder}>
            <Ionicons name="leaf-outline" size={iconSizes.xl} color={c.accentText} />
          </View>
        )}
        {badge ? (
          <View style={[styles.speciesBadge, { backgroundColor: c.overlayStrong }]}>
            <Text style={[styles.speciesBadgeText, { color: c.onImage }]} numberOfLines={1}>
              {badge}
            </Text>
          </View>
        ) : null}
        {imageCredit ? (
          <View style={styles.speciesCredit}>
            <Text style={styles.speciesCreditText} numberOfLines={2}>
              {imageCredit}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.speciesCopy}>
        <Text
          style={[styles.speciesName, { color: c.ink }, scaled(18, 23)]}
          numberOfLines={2}
        >
          {name}
        </Text>
        <Text
          style={[styles.speciesScientific, { color: c.textSecondary }, scaled(13, 18)]}
          numberOfLines={1}
        >
          {scientific}
        </Text>
        {description ? (
          <Text
            style={[styles.speciesDescription, { color: c.textSecondary }, scaled(13, 19)]}
            numberOfLines={3}
          >
            {description}
          </Text>
        ) : null}
        {status ? (
          <Text style={[styles.speciesStatus, { color: c.accentText }, scaled(12, 16)]} numberOfLines={1}>
            {status}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/* ---------------------------------------------------------------- chip de filtro */

export type AtlasFilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  variant?: 'primary' | 'action' | 'seen';
  style?: StyleProp<ViewStyle>;
};

export function AtlasFilterChip({ label, selected, onPress, style }: AtlasFilterChipProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? c.primary : c.surface,
          borderColor: selected ? c.primary : c.borderStrong,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.chipLabel,
          { color: selected ? c.onPrimary : c.ink },
          scaled(13, 18),
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* ---------------------------------------------------------------- interruptor */

export type AtlasToggleSwitchProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  showLabel?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AtlasToggleSwitch({
  label,
  value,
  onValueChange,
  showLabel = false,
  style,
}: AtlasToggleSwitchProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(value ? 1 : 0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(value ? 1 : 0);
      return;
    }
    Animated.spring(progress, {
      toValue: value ? 1 : 0,
      useNativeDriver: true,
      ...motion.spring.tab,
    }).start();
  }, [progress, reduced, value]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 20] });

  const control = (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      hitSlop={4}
      style={styles.toggleTarget}
    >
      <View
        style={[
          styles.toggleTrack,
          {
            backgroundColor: value ? c.primary : c.sand,
            borderColor: value ? c.primary : c.borderStrong,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.toggleKnob,
            {
              backgroundColor: value ? c.onPrimary : c.surface,
              borderColor: c.borderStrong,
              transform: [{ translateX }],
            },
          ]}
        />
      </View>
    </Pressable>
  );

  if (!showLabel) return <View style={style}>{control}</View>;

  return (
    <View style={[styles.toggleRow, style]}>
      <Text style={[styles.toggleLabel, { color: c.ink }, scaled(14, 20)]}>{label}</Text>
      {control}
    </View>
  );
}

/* ---------------------------------------------------------------- navegação inferior */

export type AtlasBottomNavProps = {
  active: AtlasTabKey | null;
  onTabPress: (key: AtlasTabKey) => void;
  style?: StyleProp<ViewStyle>;
};

export function AtlasBottomNav({ active, onTabPress, style }: AtlasBottomNavProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bottomNav,
        {
          backgroundColor: c.surface,
          borderTopColor: c.border,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
        },
        style,
      ]}
    >
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        const color = isActive ? c.accentText : c.textSecondary;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [styles.bottomNavTab, pressed && styles.pressed]}
          >
            <Ionicons
              name={isActive ? tab.activeIcon : tab.icon}
              size={22}
              color={color}
            />
            <Text style={[styles.bottomNavLabel, { color }, scaled(12, 15)]}>{tab.label}</Text>
            {isActive ? <View style={[styles.bottomNavIndicator, { backgroundColor: c.accentText }]} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------------------- cartões e estados */

export type AtlasAuthCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasAuthCard({ children, style }: AtlasAuthCardProps) {
  const { c, styles } = useAtlasTheme();
  return (
    <View style={[styles.authCard, { backgroundColor: c.surface, borderColor: c.border }, style]}>
      {children}
    </View>
  );
}

export type AtlasBrandProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasBrand({ children, style }: AtlasBrandProps) {
  const { c, styles } = useAtlasTheme();
  return (
    <View style={[styles.authBrandRow, style]}>
      <Ionicons name="leaf-outline" size={iconSizes.lg} color={c.accentText} />
      <Text style={[styles.brandText, { color: c.ink }]}>olondjila</Text>
      {children}
    </View>
  );
}

export type AtlasEmptyStateProps = {
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasEmptyState({ title, body, icon = 'leaf-outline', action, style }: AtlasEmptyStateProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  return (
    <View style={[styles.emptyState, style]}>
      <View style={[styles.emptyIcon, { backgroundColor: c.surfaceSubtle }]}>
        <Ionicons name={icon} size={iconSizes.xl} color={c.accentText} />
      </View>
      <Text style={[styles.emptyTitle, { color: c.ink }, scaled(20, 26)]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: c.textSecondary }, scaled(14, 21)]}>{body}</Text>
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

export type AtlasLoadingProps = {
  message?: string;
  style?: StyleProp<ViewStyle>;
};

export function AtlasLoading({ message = 'A carregar…', style }: AtlasLoadingProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();
  return (
    <View style={[styles.loadingContainer, style]}>
      <ActivityIndicator size="large" color={c.accentText} />
      <Text style={[styles.loadingText, { color: c.textSecondary }, scaled(14, 20)]}>
        {message}
      </Text>
    </View>
  );
}

export type AtlasInfoBannerProps = {
  children: React.ReactNode;
  tone?: 'default' | 'warm' | 'brand' | 'danger';
  style?: StyleProp<ViewStyle>;
};

export function AtlasInfoBanner({ children, tone = 'default', style }: AtlasInfoBannerProps) {
  const { c, styles } = useAtlasTheme();
  const tones: Record<'default' | 'warm' | 'brand' | 'danger', ViewStyle> = {
    default: { backgroundColor: c.surface },
    warm: { backgroundColor: c.surfaceWarm },
    brand: { backgroundColor: c.primary },
    danger: { backgroundColor: c.dangerSurface },
  };
  return (
    <View style={[styles.infoBanner, { borderColor: c.border }, tones[tone], style]}>{children}</View>
  );
}

export type AtlasListRowProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  caption?: string;
  iconColor?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
};

export function AtlasListRow({
  icon,
  title,
  caption,
  iconColor,
  trailing,
  onPress,
  disabled = false,
}: AtlasListRowProps) {
  const { c, styles } = useAtlasTheme();
  const { scaled } = useTextScale();

  const content = (
    <View
      style={[
        styles.listRow,
        { borderBottomColor: c.border, backgroundColor: c.surface },
        disabled && styles.disabled,
      ]}
    >
      {icon ? (
        <View style={[styles.listIcon, { backgroundColor: c.surfaceSubtle }]}>
          <Ionicons name={icon} size={iconSizes.md} color={iconColor ?? c.accentText} />
        </View>
      ) : null}
      <View style={styles.listCopy}>
        <Text style={[styles.listTitle, { color: c.ink }, scaled(15, 20)]}>{title}</Text>
        {caption ? (
          <Text style={[styles.listCaption, { color: c.textSecondary }, scaled(13, 18)]}>{caption}</Text>
        ) : null}
      </View>
      {trailing ??
        (onPress && !disabled ? (
          <Ionicons name="chevron-forward" size={iconSizes.sm} color={c.textSecondary} />
        ) : null)}
    </View>
  );

  if (onPress && !disabled) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={caption ? `${title}. ${caption}` : title}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {content}
      </Pressable>
    );
  }
  return content;
}

/* ---------------------------------------------------------------- nome científico */

export function AtlasScientificName({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const c = useThemePalette();
  return (
    <Text style={[stylesStatic.scientific, { color: c.textSecondary }, style]}>{children}</Text>
  );
}

/* ---------------------------------------------------------------- estilos dinâmicos */

function createStyles(c: ThemePalette) {
  return StyleSheet.create({
    screen: { flex: 1 },
    scroll: { flex: 1 },
    screenBody: { flex: 1 },
    screenContent: {
      flexGrow: 1,
      paddingBottom: spacing.xl,
    },
    header: {
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.base,
      paddingBottom: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.border,
      backgroundColor: c.background,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    headerLeft: { minWidth: 0, alignItems: 'flex-start' },
    headerBrand: { flex: 1, minWidth: 0 },
    headerRight: { minWidth: 0, alignItems: 'flex-end' },
    overline: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.wider,
      textTransform: 'uppercase',
      marginBottom: 2,
    },
    title: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    subtitle: {
      marginTop: spacing.sm,
      fontFamily: typography.family.ui,
    },
    subtitleItalic: {
      fontFamily: typography.family.display,
      fontStyle: 'italic',
    },
    iconButton: {
      width: dimensions.iconButton,
      height: dimensions.iconButton,
      borderRadius: radii.pill,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: StyleSheet.hairlineWidth,
    },
    iconButtonGhost: {
      backgroundColor: 'transparent',
      borderWidth: 0,
    },
    button: {
      minHeight: dimensions.controlHeight,
      minWidth: dimensions.minTouchTarget,
      borderRadius: radii.md,
      borderWidth: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
    },
    buttonGhost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
    buttonLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      letterSpacing: 0.1,
      textAlign: 'center',
    },
    disabled: { opacity: motion.disabledOpacity },
    pressed: { opacity: 0.78 },
    field: { gap: 6 },
    fieldLabel: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.wide,
      textTransform: 'uppercase',
    },
    inputWrap: {
      minHeight: dimensions.fieldHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radii.md,
      borderWidth: 1,
    },
    inputFocused: {
      borderWidth: 2,
    },
    input: {
      flex: 1,
      minWidth: 0,
      paddingVertical: spacing.sm,
      fontFamily: typography.family.ui,
    },
    errorText: {
      marginTop: 2,
      fontWeight: typography.weight.medium,
    },
    searchbar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingLeft: spacing.md,
      paddingRight: spacing.xs,
      borderRadius: radii.md,
      borderWidth: 1,
      minHeight: dimensions.controlHeight,
    },
    searchInput: {
      flex: 1,
      minWidth: 0,
      paddingVertical: spacing.sm,
      fontFamily: typography.family.ui,
    },
    clearButton: {
      width: dimensions.minTouchTarget,
      height: dimensions.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    speciesCard: {
      minHeight: 164,
      flexDirection: 'row',
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: 'hidden',
      marginBottom: spacing.md,
    },
    speciesImageWrap: {
      width: '38%',
      minHeight: 164,
      overflow: 'hidden',
    },
    speciesImage: { width: '100%', height: '100%' },
    speciesPlaceholder: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.sm,
    },
    speciesBadge: {
      position: 'absolute',
      top: spacing.sm,
      left: spacing.sm,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: radii.pill,
      maxWidth: '90%',
    },
    speciesBadgeText: {
      fontSize: 11,
      lineHeight: 14,
      fontWeight: typography.weight.bold,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
    },
    speciesCredit: {
      position: 'absolute',
      left: 4,
      right: 4,
      bottom: 4,
      paddingHorizontal: 6,
      paddingVertical: 4,
      borderRadius: radii.xs,
      backgroundColor: c.overlayStrong,
    },
    speciesCreditText: {
      color: c.onImage,
      fontSize: 11,
      lineHeight: 14,
      textAlign: 'center',
      fontWeight: typography.weight.medium,
    },
    speciesCopy: {
      flex: 1,
      minWidth: 0,
      padding: 14,
      justifyContent: 'center',
      gap: 4,
    },
    speciesName: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    speciesScientific: {
      fontFamily: typography.family.display,
      fontStyle: 'italic',
    },
    speciesDescription: {
      fontFamily: typography.family.ui,
      marginTop: 2,
    },
    speciesStatus: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      marginTop: 2,
    },
    chip: {
      minHeight: dimensions.minTouchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: radii.pill,
      borderWidth: 1,
    },
    chipLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    toggleTarget: {
      minWidth: dimensions.minTouchTarget,
      minHeight: dimensions.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleTrack: {
      width: 46,
      height: 26,
      borderRadius: 13,
      padding: 2,
      borderWidth: StyleSheet.hairlineWidth,
      justifyContent: 'center',
    },
    toggleKnob: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: StyleSheet.hairlineWidth,
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    toggleLabel: {
      flex: 1,
      fontFamily: typography.family.ui,
      fontSize: 14,
    },
    bottomNav: {
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-around',
      paddingTop: spacing.xs,
      paddingHorizontal: spacing.xs,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    bottomNavTab: {
      flex: 1,
      minHeight: 56,
      minWidth: dimensions.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      paddingVertical: 6,
    },
    bottomNavLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
      textAlign: 'center',
    },
    bottomNavIndicator: {
      width: 18,
      height: 3,
      borderRadius: 2,
      marginTop: 2,
    },
    authCard: {
      borderWidth: StyleSheet.hairlineWidth,
      borderRadius: radii.xl,
      padding: spacing.lg,
      width: '100%',
    },
    authBrandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    brandText: {
      fontFamily: typography.family.display,
      fontSize: 22,
      lineHeight: 28,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    emptyState: {
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xxl,
    },
    emptyIcon: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.base,
    },
    emptyTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      textAlign: 'center',
    },
    emptyBody: {
      fontFamily: typography.family.ui,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
    emptyAction: {
      width: '100%',
      marginTop: spacing.base,
      alignItems: 'center',
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
      minHeight: 180,
    },
    loadingText: {
      marginTop: spacing.md,
      fontFamily: typography.family.ui,
      fontSize: 14,
      lineHeight: 20,
    },
    infoBanner: {
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      marginHorizontal: dimensions.screenGutter,
      marginBottom: spacing.base,
    },
    listRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      minHeight: 64,
      gap: spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    listIcon: {
      width: 36,
      height: 36,
      borderRadius: radii.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    listCopy: { flex: 1, minWidth: 0 },
    listTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    listCaption: {
      fontFamily: typography.family.ui,
      marginTop: 2,
    },
    scientific: {
      fontFamily: typography.family.display,
      fontStyle: 'italic',
      fontSize: 13,
      lineHeight: 18,
    },
  });
}

const stylesStatic = StyleSheet.create({
  scientific: {
    fontFamily: typography.family.display,
    fontStyle: 'italic',
  },
});
