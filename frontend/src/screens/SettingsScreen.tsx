/**
 * Ecrã Configurações — conta, preferências e acessibilidade.
 *
 * Liga as preferências reais da app: notificações/offline (API), tema
 * claro/escuro (`useTheme`), escala de texto (`useTextScale`) e movimento
 * reduzido (`useMotionPreference`), todas persistidas no dispositivo.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { fetchPreferences, savePreferences, type UserPreferences } from '../services/userData';
import { useTheme } from '../hooks/useTheme';
import { useTextScale } from '../hooks/useTextScale';
import { useMotionPreference } from '../design-system/useReducedMotion';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasToggleSwitch,
  AtlasListRow,
  AtlasIconButton,
} from '../components/atlas';

export function SettingsScreen() {
  const { status, user, signOut: supabaseSignOut } = useAppAuth();
  const { scheme, setScheme } = useTheme();
  const { key: textScaleKey, setScale } = useTextScale();
  const { preference: motionPreference, reduced, setPreference } = useMotionPreference();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [notifications, setNotifications] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (status !== 'signed_in') return;
    fetchPreferences()
      .then((data) => {
        setNotifications(Boolean(data.notifications_enabled));
        setOffline(Boolean(data.offline_mode));
      })
      .catch(() => {
        // Falha de rede — mantém valores locais.
      });
  }, [status]);

  const handleLogout = async () => {
    try {
      await supabaseSignOut();
    } catch {
      // Manter a sessão atual se o signout falhar.
    }
    router.replace('/login');
  };

  const handleServerToggle = (key: 'notifications' | 'offline', next: boolean) => {
    const previous: UserPreferences = {};
    if (key === 'notifications') setNotifications(next);
    else setOffline(next);
    void savePreferences({
      ...previous,
      notifications_enabled: key === 'notifications' ? next : notifications,
      offline_mode: key === 'offline' ? next : offline,
    }).catch(() => {
      if (key === 'notifications') setNotifications(!next);
      else setOffline(!next);
    });
  };

  const accountCaption = status === 'signed_in' && user?.email ? user.email : 'Sessão não iniciada';

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="A Conta"
        title="Configurações"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}
            tone="ghost"
          />
        }
      />

      <View style={styles.content}>
        <Text style={[styles.sectionEyebrow, { color: c.accentText }, scaled(12, 16)]}>Conta</Text>
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <AtlasListRow
            icon="mail-outline"
            title="Conta conectada"
            caption={accountCaption}
            iconColor={c.accentText}
          />
          <AtlasListRow
            icon="person-outline"
            title="Dados pessoais"
            caption="Nome, e-mail e província"
            iconColor={c.accentText}
            onPress={() => router.push('/perfil')}
          />
        </View>

        <Text style={[styles.sectionEyebrow, { color: c.accentText }, scaled(12, 16)]}>
          Preferências
        </Text>
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <AtlasListRow
            icon="notifications-outline"
            title="Notificações"
            caption="Ave do dia e lembretes"
            iconColor={c.accentText}
            trailing={
              <AtlasToggleSwitch
                label="Alternar notificações"
                value={notifications}
                onValueChange={(next) => handleServerToggle('notifications', next)}
              />
            }
          />
          <AtlasListRow
            icon="cloud-offline-outline"
            title="Guia offline"
            caption="Mapas e cantos sem rede"
            iconColor={c.accentText}
            trailing={
              <AtlasToggleSwitch
                label="Alternar guia offline"
                value={offline}
                onValueChange={(next) => handleServerToggle('offline', next)}
              />
            }
          />
          <AtlasListRow
            icon="moon-outline"
            title="Tema escuro"
            caption={scheme === 'dark' ? 'Observatório (escuro)' : 'Campo (claro)'}
            iconColor={c.accentText}
            trailing={
              <AtlasToggleSwitch
                label="Alternar tema escuro"
                value={scheme === 'dark'}
                onValueChange={(next) => void setScheme(next ? 'dark' : 'light')}
              />
            }
          />
          <AtlasListRow
            icon="language-outline"
            title="Idioma"
            caption="Português (Angola)"
            iconColor={c.accentText}
            trailing={
              <Text style={[styles.pill, { color: c.accentText, backgroundColor: c.surfaceSubtle }, scaled(12, 16)]}>
                PT
              </Text>
            }
          />
        </View>

        <Text style={[styles.sectionEyebrow, { color: c.accentText }, scaled(12, 16)]}>
          Acessibilidade
        </Text>
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <AtlasListRow
            icon="text-outline"
            title="Texto maior"
            caption={textScaleKey === 'normal' ? 'Tamanho normal (100%)' : textScaleKey === 'large' ? 'Aumentado (125%)' : 'Máximo (150%)'}
            iconColor={c.accentText}
            trailing={
              <AtlasToggleSwitch
                label="Alternar texto maior"
                value={textScaleKey !== 'normal'}
                onValueChange={(next) => void setScale(next ? 'large' : 'normal')}
              />
            }
          />
          <AtlasListRow
            icon="pause-circle-outline"
            title="Reduzir movimento"
            caption={reduced ? 'Animações reduzidas' : 'Animações activas'}
            iconColor={c.accentText}
            trailing={
              <AtlasToggleSwitch
                label="Alternar movimento reduzido"
                value={reduced}
                onValueChange={(next) =>
                  void setPreference(next ? 'reduce' : motionPreference === 'reduce' ? 'system' : motionPreference === 'allow' ? 'allow' : 'system')
                }
              />
            }
          />
        </View>

        <AtlasButton
          label="Terminar sessão"
          variant="danger"
          onPress={handleLogout}
          leading={<Ionicons name="log-out-outline" size={18} color={c.onDanger} />}
          style={styles.fullButton}
        />
        <Text style={[styles.version, { color: c.textSecondary }, scaled(12, 17)]}>
          Olondjila · v1.0 · conteúdo educativo
        </Text>
      </View>
    </AtlasScreen>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    content: {
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
    },
    sectionEyebrow: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: spacing.sm,
      marginTop: spacing.sm,
    },
    card: {
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: 'hidden',
      marginBottom: spacing.sm,
    },
    pill: {
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.xs,
      overflow: 'hidden',
    },
    fullButton: { width: '100%', marginTop: spacing.base },
    version: {
      textAlign: 'center',
      marginTop: spacing.base,
      fontFamily: typography.family.ui,
    },
  });
