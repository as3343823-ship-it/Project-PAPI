import React, { useEffect, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  motion,
  radii,
  shadows,
  spacing,
  typography,
  type ThemePalette,
} from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import { useReducedMotion } from '../design-system/useReducedMotion';

export { useReducedMotion };

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: PressableProps['style'];
  scaleTo?: number;
};

/**
 * Resposta táctil de 120 ms: o conteúdo encolhe ligeiramente no toque e
 * regressa com uma mola curta. É o único movimento em elementos usados dezenas
 * de vezes por sessão — deliberadamente quase imperceptível.
 */
export function PressableScale({
  style,
  scaleTo = motion.pressedScale,
  onPressIn,
  onPressOut,
  children,
  ...pressableProps
}: PressableScaleProps) {
  const reduced = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));

  const animateTo = (toValue: number) => {
    if (reduced) {
      scale.setValue(1);
      return;
    }
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      ...(toValue === scaleTo ? motion.spring.press : motion.spring.release),
    }).start();
  };

  const animatedStyle = { transform: [{ scale }] } as const;

  return (
    <AnimatedPressable
      {...pressableProps}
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

/**
 * Entrada única e curta de um bloco (opacidade + deslocamento de 8–12 pt).
 * Não observa scroll nem anima listas; respeita movimento reduzido.
 */
export function Reveal({
  children,
  delay = 0,
  offset = 12,
  duration = motion.duration.standard,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  offset?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(reduced ? 1 : 0));

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: motion.easing.out,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, duration, progress, reduced]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [offset, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Badge de confirmação com checkmark animado (fade + escala curta).
 * Adaptado do padrão "Success check" do Transitions.dev.
 */
export function SuccessBadge({
  visible = true,
  size = 28,
  color,
  style,
}: {
  visible?: boolean;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const [scale] = useState(() => new Animated.Value(visible ? (reduced ? 1 : 0.92) : 0.92));
  const [opacity] = useState(() => new Animated.Value(visible ? 1 : 0));

  useEffect(() => {
    if (!visible) {
      scale.setValue(0.92);
      opacity.setValue(0);
      return;
    }
    if (reduced) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        ...motion.spring.release,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: motion.duration.fast,
        easing: motion.easing.out,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, reduced, scale, opacity]);

  if (!visible && reduced) return null;

  return (
    <Animated.View
      style={[
        styles.successBadge,
        { width: size, height: size, borderRadius: size / 2 },
        { transform: [{ scale }], opacity },
        style,
      ]}
    >
      <View
        style={[
          styles.successRing,
          { width: size - 8, height: size - 8, borderRadius: (size - 8) / 2 },
        ]}
      >
        <Ionicons name="checkmark" size={size * 0.48} color={color ?? c.forestRaised} />
      </View>
    </Animated.View>
  );
}

/** Bloco estático de carregamento; sem shimmer contínuo. */
export function SkeletonBlock({
  height = 14,
  width = '100%',
  radius = radii.xs,
  style,
}: {
  height?: number;
  width?: number | `${number}%`;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { styles } = useThemedStyles(createStyles);
  return <View style={[styles.skeleton, { height, width, borderRadius: radius }, style]} />;
}

export function SkeletonCard({ lines = 2 }: { lines?: number }) {
  const { styles } = useThemedStyles(createStyles);
  return (
    <View style={styles.skeletonCard}>
      <SkeletonBlock height={58} width={58} radius={radii.md} />
      <View style={styles.skeletonCopy}>
        <SkeletonBlock height={12} width="68%" />
        {Array.from({ length: lines }).map((_, index) => (
          <SkeletonBlock
            key={`line-${index}`}
            height={9}
            width={index === lines - 1 ? '42%' : '86%'}
          />
        ))}
      </View>
    </View>
  );
}

/**
 * Confirmação breve em snackbar, acima da navegação inferior. A mensagem é
 * anunciada a leitores de ecrã e o temporizador é cancelado ao desmontar.
 */
export function Toast({
  message,
  onHide,
  bottom = 100,
}: {
  message: string | null;
  onHide: () => void;
  bottom?: number;
}) {
  const reduced = useReducedMotion();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!message) return undefined;
    if (reduced) {
      progress.setValue(1);
    } else {
      Animated.timing(progress, {
        toValue: 1,
        duration: motion.duration.fast,
        easing: motion.easing.out,
        useNativeDriver: true,
      }).start();
    }

    const timer = setTimeout(() => {
      if (reduced) {
        onHide();
        return;
      }
      Animated.timing(progress, {
        toValue: 0,
        duration: motion.duration.fast,
        easing: motion.easing.inOut,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onHide();
      });
    }, 2400);

    return () => clearTimeout(timer);
  }, [message, onHide, progress, reduced]);

  if (!message) return null;

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          bottom,
          backgroundColor: c.primary,
          borderColor: c.borderStrong,
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.toastIcon, { backgroundColor: c.accentFill }]}>
        <Ionicons name="checkmark" size={14} color={c.onAccentFill} />
      </View>
      <Text style={[styles.toastText, { color: c.onPrimary }]}>{message}</Text>
    </Animated.View>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    skeleton: { backgroundColor: c.surfaceSubtle },
    skeletonCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radii.card,
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    skeletonCopy: { flex: 1, gap: spacing.sm },
    toast: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      zIndex: 20,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.md,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
      ...shadows.md,
    },
    toastIcon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toastText: {
      flex: 1,
      fontSize: typography.size.bodySmall,
      lineHeight: typography.lineHeight.bodySmall,
      fontWeight: typography.weight.semibold,
      letterSpacing: 0.1,
    },
    successBadge: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surfaceSubtle,
      borderWidth: 1,
      borderColor: c.border,
      ...shadows.sm,
    },
    successRing: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.borderStrong,
    },
  });
