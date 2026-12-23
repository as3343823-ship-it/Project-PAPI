import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppFrame, MainScroll } from '../components/atlas';
import {
  dimensions,
  radii,
  spacing,
  typography,
  type ThemePalette,
} from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import { useTextScale } from '../hooks/useTextScale';

/**
 * Moldura comum do painel administrativo: cabeçalho com o tema activo,
 * navegação de regresso e conteúdo rolável dentro do mesmo enquadramento da
 * aplicação. Os alvos de toque respeitam os 44 px mínimos.
 */
export function AdminScaffold({
  title,
  subtitle,
  backTo = '/admin',
  action,
  scroll = true,
  children,
}: {
  title: string;
  subtitle?: string;
  backTo?: string;
  action?: React.ReactNode;
  scroll?: boolean;
  children: React.ReactNode;
}) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  return (
    <AppFrame showNav={false} scene="page">
      <View style={styles.shell}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            hitSlop={8}
            onPress={() => router.replace(backTo as never)}
            style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}
          >
            <Ionicons name="arrow-back" size={21} color={c.accentText} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[styles.overline, { color: c.accentText }, scaled(11, 15)]}>
              ADMINISTRAÇÃO
            </Text>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: c.ink }, scaled(23, 29)]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: c.textSecondary }, scaled(13, 18)]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {action}
        </View>
        {scroll ? (
          <MainScroll contentContainerStyle={styles.content}>{children}</MainScroll>
        ) : (
          <View style={styles.contentFlex}>{children}</View>
        )}
      </View>
    </AppFrame>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    shell: { flex: 1 },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.md,
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.sm,
      paddingBottom: spacing.base,
    },
    backButton: {
      width: dimensions.iconButton,
      height: dimensions.iconButton,
      borderRadius: radii.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      marginTop: 2,
    },
    backPressed: { opacity: 0.75 },
    headerText: { flex: 1, gap: 2 },
    overline: {
      fontSize: typography.size.micro,
      lineHeight: typography.lineHeight.micro,
      fontWeight: typography.weight.heavy,
      letterSpacing: typography.tracking.widest,
    },
    title: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    subtitle: {
      fontSize: typography.size.label,
      lineHeight: typography.lineHeight.label,
    },
    content: { paddingBottom: 120 },
    contentFlex: { flex: 1 },
  });
