/**
 * Componentes base da referência visual Olondjila Atlas.
 *
 * Cores, tipografia, espaçamentos e raios vêm de `../design-system/atlasTokens`.
 * Implementados com componentes nativos React Native/Expo (sem DOM, CSS,
 * Tailwind ou animações web), conforme AGENTS.md.
 *
 * Design alinhado com as referências HTML de page-reference/:
 * - Cores: cerulean-sky (#1B6CA8), vermilion-action (#C24426),
 *   ochre-tracked (#F6ECD1), gallery-ivory (#FAF9F5)
 * - Tipografia: EB Garamond (serif) para títulos, Lato (sans-serif) para corpo
 * - Layout: header fixo, navegação inferior 5 tabs, cards 40% imagem / 60% metadados
 */
import React, { useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  atlasColors,
  atlasMotion,
  atlasRadii,
  atlasSpacing,
  atlasTypography,
} from '../design-system/atlasTokens';

const { family, size, weight, tracking, lineHeight } = atlasTypography;

/* ---------------------------------------------------------------- utilitários de fonte */

function displayFont(style: TextStyle = {}): TextStyle {
  return { ...style, fontFamily: family.display, fontWeight: weight.bold };
}

function bodyFont(style: TextStyle = {}): TextStyle {
  return { ...style, fontFamily: family.body ?? undefined };
}

function labelFont(style: TextStyle = {}): TextStyle {
  return {
    ...style,
    fontFamily: family.body ?? undefined,
    fontWeight: weight.bold,
    textTransform: 'uppercase',
  };
}

/* ---------------------------------------------------------------- container de ecrã */

export type AtlasScreenProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasScreen({ children, style }: AtlasScreenProps) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

/* ---------------------------------------------------------------- header superior */

export type AtlasHeaderProps = {
  overline?: string;
  title: string;
  right?: React.ReactNode;
  left?: React.ReactNode;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
};

export function AtlasHeader({ overline, title, right, left, subtitle, style }: AtlasHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      <View style={styles.headerRow}>
        {left ? <View style={styles.headerLeft}>{left}</View> : null}
        <View style={styles.headerBrand}>
          {overline ? (
            <Text style={[labelFont({ color: atlasColors.ceruleanSky, fontSize: size.labelSm }), styles.overline]}>
              {overline}
            </Text>
          ) : null}
          <Text style={[displayFont({ color: atlasColors.lightOnSurface, fontSize: size.displayLgMobile }), styles.title]}>
            {title}
          </Text>
        </View>
        {right ? <View style={styles.headerRight}>{right}</View> : null}
      </View>
      {subtitle ? (
        <Text style={[bodyFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.bodySm }), styles.subtitle]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- botão com feedback de toque */

export type AtlasButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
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
  style,
  accessibilityLabel,
}: AtlasButtonProps) {
  const [pressed] = useState(() => new Animated.Value(1));
  const handlePressIn = useCallback(() => {
    if (disabled || loading) return;
    Animated.spring(pressed, { toValue: atlasMotion.pressedScale, useNativeDriver: true }).start();
  }, [disabled, loading, pressed]);
  const handlePressOut = useCallback(() => {
    if (disabled || loading) return;
    Animated.spring(pressed, { toValue: 1, useNativeDriver: true }).start();
  }, [disabled, loading, pressed]);

  const base = [
    styles.button,
    variant === 'primary' && styles.buttonPrimary,
    variant === 'secondary' && styles.buttonSecondary,
    variant === 'outline' && styles.buttonOutline,
    variant === 'ghost' && styles.buttonGhost,
    variant === 'danger' && styles.buttonDanger,
    disabled && styles.buttonDisabled,
    style,
  ];

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled || loading}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[{ transform: [{ scale: pressed }] }, base]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' ? atlasColors.white : atlasColors.ceruleanSky} />
      ) : (
        <>
          {leading}
          <Text style={[labelFont({ fontSize: size.labelMd }), styles.buttonLabel]}>{label}</Text>
          {trailing}
        </>
      )}
    </AnimatedPressable>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/* ---------------------------------------------------------------- campo de texto */

export type AtlasTextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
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
  const [focused, setFocused] = useState(false);
  const hasError = Boolean(error);
  return (
    <View style={[styles.field, style]}>
      <Text style={[labelFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.labelMd }), styles.fieldLabel]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputFocused,
          hasError && styles.inputError,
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
          style={[
            bodyFont({ color: atlasColors.lightOnSurface, fontSize: size.bodyMd }),
            styles.input,
          ]}
          placeholderTextColor={atlasColors.lightOnSurfaceVariant}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {trailing}
      </View>
      {hasError ? (
        <Text style={[bodyFont({ color: atlasColors.lightError, fontSize: size.bodySm }), styles.errorText]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- searchbar */

export type AtlasSearchbarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
};

export function AtlasSearchbar({ value, onChangeText, placeholder, accessibilityLabel, style }: AtlasSearchbarProps) {
  return (
    <View style={[styles.searchbar, style]}>
      <Ionicons name="search-outline" size={18} color={atlasColors.lightOnSurfaceVariant} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'Pesquisar'}
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={atlasColors.lightOnSurfaceVariant}
        style={[bodyFont({ color: atlasColors.lightOnSurface, fontSize: size.bodyMd }), styles.searchInput]}
        returnKeyType="search"
      />
      {value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} accessibilityLabel="Limpar pesquisa" style={styles.clearButton}>
          <Ionicons name="close-circle" size={18} color={atlasColors.lightOnSurfaceVariant} />
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- card de espécie (40% imagem / 60% metadados) */

export type AtlasSpeciesCardProps = {
  imageSource: ImageSourcePropType | { uri: string };
  imageCredit?: string;
  badge?: string;
  name: string;
  scientific: string;
  description?: string;
  status?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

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
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.speciesCard, style]}>
      <View style={styles.speciesImageWrap}>
        <Image source={imageSource} style={styles.speciesImage} resizeMode="cover" />
        {badge ? (
          <View style={styles.speciesBadge}>
            <Text style={[labelFont({ color: atlasColors.white, fontSize: size.labelSm }), styles.speciesBadgeText]}>
              {badge}
            </Text>
          </View>
        ) : null}
        {imageCredit ? (
          <View style={styles.speciesCredit}>
            <Text style={[bodyFont({ color: atlasColors.white, fontSize: 7 }), styles.speciesCreditText]}>
              {imageCredit}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.speciesCopy}>
        {badge ? (
          <View style={styles.speciesMetaRow}>
            <View style={styles.speciesBadge}>
              <Text style={[labelFont({ color: atlasColors.white, fontSize: size.labelSm }), styles.speciesBadgeText]}>
                {badge}
              </Text>
            </View>
            {status ? <Text style={[bodyFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.labelSm })]}>
              {status}
            </Text> : null}
          </View>
        ) : null}
        <Text style={[displayFont({ color: atlasColors.lightOnSurface, fontSize: size.titleLg }), styles.speciesName]}>
          {name}
        </Text>
        <Text style={[bodyFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.bodySm, fontStyle: 'italic' })]}>
          {scientific}
        </Text>
        {description ? (
          <Text style={[bodyFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.bodySm }), styles.speciesDescription]}>
            {description}
          </Text>
        ) : null}
      </View>
      <View style={styles.speciesArrow}>
        <Ionicons name="arrow-forward" size={16} color={atlasColors.vermilionAction} />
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

export function AtlasFilterChip({ label, selected, onPress, variant = 'action', style }: AtlasFilterChipProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={[styles.filterChip, variantStyles[variant], selected && selectedStyles[variant], style]}>
      <Text style={[labelFont({ fontSize: size.labelMd, color: selected ? atlasColors.white : atlasColors.ceruleanSky }), styles.filterChipText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const variantStyles: Record<string, ViewStyle> = {
  primary: { backgroundColor: atlasColors.ceruleanSky, borderColor: atlasColors.ceruleanSky },
  action: { backgroundColor: 'transparent', borderColor: atlasColors.ceruleanSky },
  seen: { backgroundColor: atlasColors.ochreTracked, borderColor: atlasColors.lightOutlineVariant },
};

const selectedStyles: Record<string, ViewStyle> = {
  primary: { backgroundColor: atlasColors.lightPrimary },
  action: { backgroundColor: atlasColors.ceruleanSky },
  seen: { backgroundColor: atlasColors.ochreTracked },
};

/* ---------------------------------------------------------------- toggle switch */

export type AtlasToggleSwitchProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export function AtlasToggleSwitch({ label, value, onValueChange, style }: AtlasToggleSwitchProps) {
  const [pressed] = useState(() => new Animated.Value(1));
  const knobBackground = value ? atlasColors.ceruleanSky : atlasColors.lightSurfaceContainerLowest;
  return (
    <View style={[styles.toggleRow, style]}>
      <View style={styles.toggleTrack}>
        <Animated.View
          style={[
            styles.toggleKnob,
            { transform: [{ translateX: value ? 18 : 0 }], backgroundColor: knobBackground },
          ]}
        />
      </View>
      <AnimatedPressable
        onPress={() => onValueChange(!value)}
        onPressIn={() => Animated.spring(pressed, { toValue: 0.95, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(pressed, { toValue: 1, useNativeDriver: true }).start()}
        style={[{ transform: [{ scale: pressed }] }, styles.toggleButton]}
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        accessibilityLabel={label}
      />
      <Text style={[bodyFont({ color: atlasColors.lightOnSurfaceVariant, fontSize: size.bodySm })]}>
        {label}
      </Text>
    </View>
  );
}

/* ---------------------------------------------------------------- navegação inferior (5 tabs) */

export type AtlasBottomNavProps = {
  active: 'inicio' | 'explorar' | 'identificar' | 'aprender' | 'perfil';
  onTabPress: (key: 'inicio' | 'explorar' | 'identificar' | 'aprender' | 'perfil') => void;
  style?: StyleProp<ViewStyle>;
};

const TABS: { key: 'inicio' | 'explorar' | 'identificar' | 'aprender' | 'perfil'; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'inicio', label: 'Início', icon: 'home-outline' },
  { key: 'explorar', label: 'Explorar', icon: 'compass-outline' },
  { key: 'identificar', label: 'Identificar', icon: 'camera-outline' },
  { key: 'aprender', label: 'Aprender', icon: 'book-outline' },
  { key: 'perfil', label: 'Perfil', icon: 'person-outline' },
];

export function AtlasBottomNav({ active, onTabPress, style }: AtlasBottomNavProps) {
  return (
    <View style={[styles.bottomNav, style]}>
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            style={styles.bottomNavTab}
          >
            <Ionicons
              name={tab.icon}
              size={20}
              color={isActive ? atlasColors.ceruleanSky : atlasColors.lightOnSurfaceVariant}
              style={styles.bottomNavIcon}
            />
            <Text style={[labelFont({ fontSize: size.labelSm, color: isActive ? atlasColors.ceruleanSky : atlasColors.lightOnSurfaceVariant })]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------------------------------------------------------------- card de auth */

export type AtlasAuthCardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasAuthCard({ children, style }: AtlasAuthCardProps) {
  return <View style={[styles.authCard, style]}>{children}</View>;
}

export type AtlasBrandProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function AtlasBrand({ children, style }: AtlasBrandProps) {
  return (
    <View style={[styles.authBrandRow, style]}>
      <Ionicons name="leaf-outline" size={22} color={atlasColors.ceruleanSky} />
      <Text style={[displayFont({ color: atlasColors.lightOnSurface, fontSize: 21 })]}>olondjila</Text>
      {children}
    </View>
  );
}

/* ---------------------------------------------------------------- estado vazio */

export type AtlasEmptyStateProps = {
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
};

export function AtlasEmptyState({ title, body, icon = 'leaf-outline', style }: AtlasEmptyStateProps) {
  return (
    <View style={[styles.emptyState, style]}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={32} color={atlasColors.ceruleanSky} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

/* ---------------------------------------------------------------- estado de loading */

export type AtlasLoadingProps = {
  message?: string;
  style?: StyleProp<ViewStyle>;
};

export function AtlasLoading({ message = 'A carregar…', style }: AtlasLoadingProps) {
  return (
    <View style={[styles.loadingContainer, style]}>
      <ActivityIndicator size="large" color={atlasColors.ceruleanSky} />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
}

/* ---------------------------------------------------------------- banner informativo */

export type AtlasInfoBannerProps = {
  children: React.ReactNode;
  tone?: 'default' | 'warm' | 'brand' | 'danger';
  style?: StyleProp<ViewStyle>;
};

export function AtlasInfoBanner({ children, tone = 'default', style }: AtlasInfoBannerProps) {
  return <View style={[styles.infoBanner, cardTones[tone], style]}>{children}</View>;
}

const cardTones: Record<'default' | 'warm' | 'brand' | 'danger', ViewStyle> = {
  default: { backgroundColor: atlasColors.lightSurfaceContainerLowest },
  warm: { backgroundColor: atlasColors.ochreTracked },
  brand: { backgroundColor: atlasColors.ceruleanSky },
  danger: { backgroundColor: '#F8E7E1' },
};

/* ---------------------------------------------------------------- lista de ações */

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
  const content = (
    <View style={[styles.listRow, disabled && styles.listRowDisabled]}>
      {icon ? (
        <View style={[styles.listIcon, iconColor ? { backgroundColor: mixAlpha(iconColor, 0.1) } : {}]}>
          <Ionicons name={icon} size={18} color={iconColor ?? atlasColors.ceruleanSky} />
        </View>
      ) : null}
      <View style={styles.listCopy}>
        <Text style={styles.listTitle}>{title}</Text>
        {caption ? <Text style={styles.listCaption}>{caption}</Text> : null}
      </View>
      {trailing ?? (!disabled ? <Ionicons name="chevron-forward" size={16} color={atlasColors.lightOnSurfaceVariant} /> : null)}
    </View>
  );

  if (onPress && !disabled) {
    return <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ disabled }}>{content}</Pressable>;
  }
  return content;
}

function mixAlpha(color: string, alpha: number): string {
  const c = color.startsWith('#') ? color.slice(1) : color;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ---------------------------------------------------------------- estilos */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  header: {
    paddingHorizontal: atlasSpacing.pageMargin,
    paddingTop: atlasSpacing.gutterLg,
    paddingBottom: atlasSpacing.gutterMd,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.galleryIvory,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: atlasSpacing.gutterSm },
  headerLeft: { minWidth: 0 },
  headerBrand: { flex: 1, minWidth: 0 },
  headerRight: { minWidth: 0 },
  overline: { marginBottom: 2 },
  title: { lineHeight: lineHeight.headlineLg, letterSpacing: tracking.tight },
  subtitle: { marginTop: 4, lineHeight: lineHeight.bodySm },
  button: {
    minHeight: 52,
    borderRadius: atlasRadii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: atlasSpacing.sm,
    paddingHorizontal: atlasSpacing.base,
    minWidth: atlasSpacing.minTouchTarget ?? 44,
  },
  buttonPrimary: { backgroundColor: atlasColors.vermilionAction },
  buttonSecondary: { backgroundColor: atlasColors.ceruleanSky },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: atlasColors.ceruleanSky },
  buttonGhost: { backgroundColor: 'transparent' },
  buttonDanger: { backgroundColor: atlasColors.lightError },
  buttonDisabled: { opacity: 0.48 },
  buttonLabel: {
    fontFamily: family.body ?? undefined,
    fontWeight: weight.bold,
    fontSize: size.labelLg,
    color: atlasColors.white,
  },
  field: { gap: 6 },
  fieldLabel: { textTransform: 'uppercase', letterSpacing: tracking.wide },
  inputWrap: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: atlasSpacing.sm,
    paddingHorizontal: atlasSpacing.gutterMd,
    borderRadius: atlasRadii.md,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
  },
  inputFocused: { borderColor: atlasColors.ceruleanSky },
  inputError: { borderColor: atlasColors.lightError },
  input: { flex: 1, minWidth: 0, color: atlasColors.lightOnSurface, paddingVertical: atlasSpacing.sm },
  errorText: { marginTop: 2 },
  searchbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: atlasSpacing.sm,
    paddingHorizontal: atlasSpacing.gutterMd,
    borderRadius: atlasRadii.md,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    minHeight: 52,
  },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: atlasSpacing.sm },
  clearButton: { padding: 4 },
  speciesCard: {
    minHeight: 168,
    flexDirection: 'row',
    borderRadius: atlasRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    overflow: 'hidden',
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  speciesImageWrap: { width: '40%', height: '100%', backgroundColor: '#D8DED0' },
  speciesImage: { width: '100%', height: '100%' },
  speciesBadge: {
    position: 'absolute',
    top: atlasSpacing.gutterSm,
    left: atlasSpacing.gutterSm,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: atlasRadii.full,
    backgroundColor: 'rgba(27,108,168,0.9)',
  },
  speciesBadgeText: { fontSize: size.labelSm },
  speciesCredit: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: 6,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(11,20,15,0.7)',
  },
  speciesCreditText: { textAlign: 'center' },
  speciesCopy: { flex: 1, padding: atlasSpacing.cardPadding, justifyContent: 'center', gap: atlasSpacing.gutterXs },
  speciesMetaRow: { flexDirection: 'row', gap: atlasSpacing.gutterSm, alignItems: 'center', marginBottom: 2 },
  speciesName: { marginTop: 2, lineHeight: lineHeight.titleLg },
  speciesDescription: { marginTop: 2, lineHeight: lineHeight.bodySm },
  speciesArrow: { padding: atlasSpacing.sm },
  filterChip: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: atlasSpacing.gutterLg,
    paddingVertical: atlasSpacing.gutterXs,
    borderRadius: atlasRadii.full,
    borderWidth: 1,
  },
  filterChipText: { lineHeight: lineHeight.labelMd },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: atlasSpacing.gutterMd,
  },
  toggleTrack: {
    width: 34,
    height: 18,
    borderRadius: 999,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
  },
  toggleKnob: { width: 14, height: 14, borderRadius: 999, margin: 2 },
  toggleButton: { width: 14, height: 14 },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: atlasSpacing.gutterSm,
    paddingHorizontal: atlasSpacing.gutterXs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  bottomNavTab: { alignItems: 'center', gap: atlasSpacing.gutterXs, paddingVertical: atlasSpacing.gutterXs },
  bottomNavIcon: { marginBottom: 2 },
  authCard: {
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    borderRadius: atlasRadii.md,
    padding: atlasSpacing.gutterXl,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  authBrandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 40,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6EFFA',
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: family.display ?? undefined,
    fontSize: size.titleLg,
    fontWeight: weight.bold,
    color: atlasColors.lightOnSurface,
    marginBottom: 6,
  },
  emptyBody: {
    fontSize: size.bodyMd,
    color: atlasColors.lightOnSurfaceVariant,
    lineHeight: lineHeight.bodyMd,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.galleryIvory,
  },
  loadingText: {
    marginTop: 12,
    fontSize: size.bodyMd,
    color: atlasColors.lightOnSurfaceVariant,
  },
  infoBanner: {
    padding: 16,
    borderRadius: atlasRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  listRowDisabled: { opacity: 0.5 },
  listIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6EFFA',
  },
  listCopy: { flex: 1, minWidth: 0 },
  listTitle: {
    fontFamily: family.display ?? undefined,
    fontSize: size.titleMd,
    fontWeight: weight.bold,
    color: atlasColors.lightOnSurface,
  },
  listCaption: {
    fontSize: size.bodySm,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: lineHeight.bodySm,
  },
});
