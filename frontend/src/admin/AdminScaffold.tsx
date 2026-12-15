import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppFrame, MainScroll } from '../screens';
import { colors, dimensions, spacing, typography } from '../design-system';

/**
 * Moldura comum do painel administrativo: cabeçalho escuro, navegação de
 * regresso e conteúdo rolável dentro do mesmo enquadramento da aplicação.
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
            <Ionicons name="arrow-back" size={21} color={colors.amberLight} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.overline}>ADMINISTRAÇÃO</Text>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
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

const styles = StyleSheet.create({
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
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    marginTop: 2,
  },
  backPressed: { opacity: 0.75 },
  headerText: { flex: 1, gap: 2 },
  overline: {
    color: colors.amberLight,
    fontSize: typography.size.overline,
    lineHeight: 14,
    fontWeight: typography.weight.heavy,
    letterSpacing: typography.tracking.widest,
  },
  title: {
    color: colors.paper,
    fontFamily: typography.family.display,
    fontSize: typography.size.titleSmall,
    lineHeight: typography.lineHeight.titleSmall,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.snug,
  },
  subtitle: {
    color: 'rgba(251,246,236,0.78)',
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
  content: { paddingBottom: 120 },
  contentFlex: { flex: 1 },
});
