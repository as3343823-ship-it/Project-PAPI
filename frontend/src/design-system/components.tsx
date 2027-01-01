import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  dimensions,
  iconSizes,
  interactionColorsBase,
  motion,
  radii,
  shadows,
  spacing,
  themeColors,
  typography,
} from './tokens';
import { useReducedMotion } from './useReducedMotion';
import { useTheme } from '../hooks/useTheme';
import { useTextScale } from '../hooks/useTextScale';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TactileProps = Omit<PressableProps, 'style'> & {
  style?: PressableProps['style'];
  scaleTo?: number;
};

/** Resposta de toque curta e discreta para todos os controlos. */
function Tactile({ style, scaleTo = motion.pressedScale, onPressIn, onPressOut, children, ...props }: TactileProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));

  const animateTo = (value: number) => {
    if (reduced) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      ...(value === scaleTo ? motion.spring.press : motion.spring.release),
    }).start();
  };

  const animatedStyle = { transform: [{ scale }] } as const;

  return (
    <AnimatedPressable
      {...props}
      onPressIn={(event) => {
        animateTo(scaleTo);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateTo(1);
        onPressOut?.(event);
      }}
      style={
        typeof style === 'function'
          ? (state) => [style(state), animatedStyle]
          : [style, animatedStyle]
      }
    >
      {children}
    </AnimatedPressable>
  );
}

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'quiet' | 'danger';

function buttonVariants(c: ReturnType<typeof themeColors>): Record<ButtonVariant, ViewStyle> {
  return {
    primary: { backgroundColor: c.primary, borderColor: c.primary },
    secondary: { backgroundColor: c.surface, borderColor: c.borderStrong },
    accent: { backgroundColor: c.accentFill, borderColor: c.accentFill },
    quiet: { backgroundColor: 'transparent', borderColor: 'transparent' },
    danger: { backgroundColor: c.dangerFill, borderColor: c.dangerFill },
  };
}

function buttonLabelVariants(c: ReturnType<typeof themeColors>): Record<ButtonVariant, TextStyle> {
  return {
    primary: { color: c.onPrimary },
    secondary: { color: c.ink },
    accent: { color: c.onAccentFill },
    quiet: { color: c.accentText },
    danger: { color: c.onDanger },
  };
}

function cardTones(c: ReturnType<typeof themeColors>): Record<'default' | 'warm' | 'brand' | 'danger', ViewStyle> {
  return {
    default: { backgroundColor: c.surface, borderColor: c.border },
    warm: { backgroundColor: c.surfaceWarm, borderColor: c.border },
    brand: { backgroundColor: c.primary, borderColor: c.primary },
    danger: { backgroundColor: c.dangerSurface, borderColor: c.danger },
  };
}

function statusVariants(c: ReturnType<typeof themeColors>): Record<string, TextStyle> {
  const ic = interactionColorsBase(c);
  return {
    success: { color: ic.success.foreground, backgroundColor: ic.success.background },
    warning: { color: ic.warning.foreground, backgroundColor: ic.warning.background },
    danger: { color: ic.danger.foreground, backgroundColor: ic.danger.background },
    info: { color: ic.info.foreground, backgroundColor: ic.info.background },
    neutral: { color: ic.neutral.foreground, backgroundColor: ic.neutral.background },
  };
}

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label?: string;
  children?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityState?: React.ComponentProps<typeof Pressable>['accessibilityState'];
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

export function Button({
  label,
  children,
  leading,
  trailing,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
  accessibilityState,
  style,
  labelStyle,
  ...pressableProps
}: ButtonProps) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const { scaled } = useTextScale();
  const variants = buttonVariants(c);
  const labelVariants = buttonLabelVariants(c);

  return (
    <Tactile
      {...pressableProps}
      accessibilityRole={pressableProps.accessibilityRole ?? 'button'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      style={[styles.button, variants[variant], disabled && styles.disabled, style]}
    >
      {leading}
      {label ? (
        <Text
          style={[
            styles.buttonLabel,
            labelVariants[variant],
            scaled(typography.size.bodySmall + 1, typography.lineHeight.bodySmall),
            labelStyle,
          ]}
        >
          {label}
        </Text>
      ) : (
        children
      )}
      {trailing}
    </Tactile>
  );
}

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  helperText?: string;
  error?: string | null;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  showLabel?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  fieldStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function TextField({
  label,
  helperText,
  error,
  leading,
  trailing,
  showLabel = true,
  containerStyle,
  fieldStyle,
  inputStyle,
  onFocus,
  onBlur,
  accessibilityLabel,
  accessibilityHint,
  ...inputProps
}: TextFieldProps) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const { scaled } = useTextScale();
  const [focused, setFocused] = useState(false);
  const helper = error || helperText;

  return (
    <View style={[styles.field, containerStyle]}>
      {showLabel ? (
        <Text style={[styles.fieldLabel, { color: c.textSecondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: focused ? c.surfaceSubtle : c.surface,
            borderColor: error ? c.danger : focused ? c.accentText : c.borderStrong,
          },
          fieldStyle,
        ]}
      >
        {leading}
        <TextInput
          {...inputProps}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={helper ?? accessibilityHint}
          placeholderTextColor={c.textSecondary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: c.ink }, scaled(15, 21), inputStyle]}
        />
        {trailing}
      </View>
      {helper ? (
        <Text
          style={[
            error ? styles.errorText : styles.helperText,
            { color: error ? c.danger : c.textSecondary },
            scaled(12, 17),
          ]}
        >
          {helper}
        </Text>
      ) : null}
    </View>
  );
}

type SearchFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  accessibilityLabel: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
};

export function SearchField({ value, onChangeText, accessibilityLabel, placeholder, style }: SearchFieldProps) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);

  const trailing = value.length > 0 ? (
    <Tactile
      onPress={() => onChangeText('')}
      accessibilityRole="button"
      accessibilityLabel="Limpar pesquisa"
      hitSlop={4}
      scaleTo={0.9}
      style={styles.clearButton}
    >
      <Ionicons name="close-circle" size={iconSizes.md} color={c.textSecondary} />
    </Tactile>
  ) : null;

  return (
    <TextField
      label={accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      placeholder={placeholder ?? 'Pesquisar'}
      value={value}
      onChangeText={onChangeText}
      returnKeyType="search"
      showLabel={false}
      leading={<Ionicons name="search-outline" size={iconSizes.md} color={c.textSecondary} />}
      trailing={trailing}
      containerStyle={style}
      fieldStyle={styles.searchField}
    />
  );
}

type InfoCardProps = Omit<ViewProps, 'style' | 'children'> & {
  children: React.ReactNode;
  tone?: 'default' | 'warm' | 'brand' | 'danger';
  style?: StyleProp<ViewStyle>;
};

export function InfoCard({ children, tone = 'default', style, ...viewProps }: InfoCardProps) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const tones = cardTones(c);

  return <View {...viewProps} style={[styles.card, tones[tone], style]}>{children}</View>;
}

export type StatusVariant = keyof ReturnType<typeof statusVariants>;

export function StatusTag({
  label,
  variant = 'neutral',
  accessibilityLabel,
}: {
  label: string;
  variant?: StatusVariant;
  accessibilityLabel?: string;
}) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const { scaled } = useTextScale();
  const variants = statusVariants(c);

  return (
    <Text
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.statusTag, variants[variant], scaled(12, 16)]}
    >
      {label}
    </Text>
  );
}

export function StatePanel({
  variant,
  title,
  body,
  action,
}: {
  variant: 'loading' | 'error' | 'empty';
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const { scaled } = useTextScale();

  return (
    <View
      accessibilityLiveRegion={variant === 'error' ? 'polite' : 'none'}
      style={[styles.statePanel, { backgroundColor: c.surface, borderColor: c.border }]}
    >
      {variant === 'loading' ? (
        <ActivityIndicator color={c.accentText} />
      ) : (
        <View
          style={[
            styles.stateIcon,
            { backgroundColor: variant === 'error' ? c.dangerSurface : c.surfaceSubtle },
          ]}
        >
          <Ionicons
            name={variant === 'error' ? 'alert-circle-outline' : 'leaf-outline'}
            size={iconSizes.lg}
            color={variant === 'error' ? c.danger : c.accentText}
          />
        </View>
      )}
      <Text
        accessibilityRole="header"
        style={[styles.stateTitle, { color: c.ink }, scaled(20, 26)]}
      >
        {title}
      </Text>
      {body ? (
        <Text style={[styles.stateBody, { color: c.textSecondary }, scaled(14, 21)]}>{body}</Text>
      ) : null}
      {action}
    </View>
  );
}

/**
 * Folha modal com entrada curta e véu em fade. O fecho é mais rápido que a
 * abertura e o movimento é desligado quando o utilizador o pede. O botão
 * Android "voltar" e o toque no véu fecham o painel.
 */
export function ModalPanel({
  visible,
  onRequestClose,
  title,
  children,
  placement = 'bottom',
}: {
  visible: boolean;
  onRequestClose: () => void;
  title: string;
  children: React.ReactNode;
  placement?: 'bottom' | 'center';
}) {
  const { scheme } = useTheme();
  const c = themeColors(scheme);
  const { scaled } = useTextScale();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(visible ? 1 : 0));
  const closeLabel = `Fechar ${title}`;

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return undefined;
    const target = globalThis as unknown as {
      addEventListener?: (type: string, listener: (event: { key?: string }) => void) => void;
      removeEventListener?: (type: string, listener: (event: { key?: string }) => void) => void;
    };
    const onKeyDown = (event: { key?: string }) => {
      if (event.key === 'Escape') onRequestClose();
    };
    target.addEventListener?.('keydown', onKeyDown);
    return () => target.removeEventListener?.('keydown', onKeyDown);
  }, [onRequestClose, visible]);

  useEffect(() => {
    if (!visible) return;
    if (reduced) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.duration.panel,
      easing: motion.easing.drawer,
      useNativeDriver: true,
    }).start();
  }, [progress, reduced, visible]);

  if (!visible) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [32, 0] });
  const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      <Animated.View
        style={[
          styles.modalOverlay,
          { backgroundColor: c.scrim },
          placement === 'center' && styles.modalCentered,
          { opacity: progress },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Fechar painel"
        />
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.modalSurface,
            { backgroundColor: c.paper, borderColor: c.borderStrong },
            placement === 'bottom' ? styles.modalBottom : styles.modalCenter,
            { transform: placement === 'bottom' ? [{ translateY }] : [{ scale }] },
          ]}
        >
          <View style={[styles.modalHandle, { backgroundColor: c.borderStrong }]} />
          <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
            <Text
              accessibilityRole="header"
              style={[styles.modalTitle, { color: c.ink }, scaled(21, 27)]}
            >
              {title}
            </Text>
            <Tactile
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              onPress={onRequestClose}
              scaleTo={0.92}
              style={[styles.modalCloseButton, { backgroundColor: c.surfaceSubtle }]}
            >
              <Ionicons name="close" size={iconSizes.md} color={c.ink} />
            </Tactile>
          </View>
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: dimensions.controlHeight,
    minWidth: dimensions.minTouchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonLabel: {
    fontFamily: typography.family.ui,
    fontSize: typography.size.bodySmall + 1,
    lineHeight: typography.lineHeight.bodySmall,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.1,
  },
  disabled: { opacity: motion.disabledOpacity },
  field: { gap: 6 },
  fieldLabel: {
    fontSize: typography.size.caption,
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
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: typography.family.ui,
    fontSize: typography.size.bodySmall,
    paddingVertical: spacing.sm,
  },
  searchField: {
    minHeight: 54,
  },
  clearButton: {
    width: dimensions.minTouchTarget,
    height: dimensions.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.xs,
  },
  helperText: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
  errorText: {
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
    fontWeight: typography.weight.medium,
  },
  card: {
    padding: spacing.base,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statusTag: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: typography.weight.bold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  statePanel: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stateIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  stateTitle: {
    textAlign: 'center',
    fontFamily: typography.family.display,
    fontSize: typography.size.heading,
    lineHeight: typography.lineHeight.heading,
    fontWeight: typography.weight.bold,
  },
  stateBody: {
    textAlign: 'center',
    fontFamily: typography.family.ui,
    fontSize: typography.size.bodySmall,
    lineHeight: typography.lineHeight.bodySmall,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  modalCentered: { justifyContent: 'center' },
  modalSurface: {
    width: '100%',
    maxWidth: dimensions.contentMaxWidth,
    maxHeight: '88%',
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.xl,
    ...shadows.lg,
  },
  modalBottom: {
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
  },
  modalCenter: { borderRadius: radii.xl },
  modalHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
  modalHeader: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    flex: 1,
    fontFamily: typography.family.display,
    fontSize: typography.size.heading,
    lineHeight: typography.lineHeight.heading,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.snug,
  },
  modalCloseButton: {
    width: dimensions.iconButton,
    height: dimensions.iconButton,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: { flexShrink: 1 },
  modalContent: { padding: spacing.lg, gap: spacing.md },
});
