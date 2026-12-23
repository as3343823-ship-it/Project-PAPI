/**
 * Tela Configurações — reconstruída com base em `page-reference/configura_es_olondjila_atlas.html`.
 *
 * Preserva a lógica de preferências e logout (Supabase) e aplica o visual de
 * referência (secções Conta / Preferências / Acessibilidade com toggle switches).
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../screens';
import {
  fetchPreferences,
  savePreferences,
  UserPreferences,
} from '../services/userData';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasToggleSwitch,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function SettingsScreen() {
  const { status, user, signOut: supabaseSignOut } = useAppAuth();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [notifications, setNotifications] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (status !== 'signed_in') return;
    fetchPreferences()
      .then((data) => {
        setPreferences(data);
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

  const handleToggle = (key: 'notifications' | 'offline', next: boolean) => {
    const previous = preferences ?? {};
    if (key === 'notifications') setNotifications(next);
    else setOffline(next);
    void savePreferences({
      ...previous,
      notifications_enabled: key === 'notifications' ? next : previous.notifications_enabled,
      offline_mode: key === 'offline' ? next : previous.offline_mode,
    }).catch(() => {
      if (key === 'notifications') setNotifications(!next);
      else setOffline(!next);
    });
  };

  const accountCaption = status === 'signed_in' && user?.email ? user.email : 'Sessão não iniciada';

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="A Conta"
        title="Configurações"
        left={
          <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
        }
      />

      {/* Secção Conta */}
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>Conta</Text>
        <View style={styles.card}>
          <ListRow
            icon="mail-outline"
            title="Conta conectada"
            caption={accountCaption}
            iconColor={atlasColors.ceruleanSky}
          />
          <ListRow
            icon="person-outline"
            title="Dados pessoais"
            caption="Nome, e-mail e província"
            iconColor={atlasColors.ceruleanSky}
            onPress={() => router.push('/perfil')}
          />
        </View>
      </View>

      {/* Secção Preferências */}
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>Preferências</Text>
        <View style={styles.card}>
          <ListRow
            icon="notifications-outline"
            title="Notificações"
            caption="Ave do dia e lembretes"
            iconColor={atlasColors.ceruleanSky}
            trailing={
              <AtlasToggleSwitch
                label="Alternar notificações"
                value={notifications}
                onValueChange={(next) => handleToggle('notifications', next)}
              />
            }
          />
          <ListRow
            icon="cloud-offline-outline"
            title="Guia offline"
            caption="Mapas e cantos sem rede"
            iconColor="#BF6738"
            trailing={
              <AtlasToggleSwitch
                label="Alternar guia offline"
                value={offline}
                onValueChange={(next) => handleToggle('offline', next)}
              />
            }
          />
          <ListRow
            icon="triangle-outline"
            title="Idioma"
            caption="Português (Angola)"
            iconColor={atlasColors.ceruleanSky}
            trailing={<Text style={styles.pill}>PT</Text>}
          />
        </View>
      </View>

      {/* Secção Acessibilidade e dados */}
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>Acessibilidade</Text>
        <View style={styles.card}>
          <ListRow
            icon="text-outline"
            title="Texto maior"
            caption="Leitura confortável ao sol"
            iconColor={atlasColors.ceruleanSky}
            trailing={
              <AtlasToggleSwitch
                label="Alternar texto maior"
                value={false}
                onValueChange={() => {}}
              />
            }
          />
        </View>
      </View>

      <AtlasButton
        label="Terminar sessão"
        variant="danger"
        onPress={handleLogout}
        leading={<Ionicons name="log-out-outline" size={18} color={atlasColors.white} />}
        style={styles.fullButton}
      />
      <Text style={styles.version}>Olondjila · v1.0 · conteúdo educativo</Text>
    </AtlasScreen>
  );
}

function ListRow({
  icon,
  title,
  caption,
  iconColor,
  trailing,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  caption: string;
  iconColor?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}) {
  const content = (
    <View style={styles.listRow}>
      <View style={[styles.listIcon, iconColor ? { backgroundColor: mixAlpha(iconColor, 0.1) } : {}]}>
        <Ionicons name={icon} size={18} color={iconColor ?? atlasColors.ceruleanSky} />
      </View>
      <View style={styles.listCopy}>
        <Text style={styles.listTitle}>{title}</Text>
        <Text style={styles.listCaption}>{caption}</Text>
      </View>
      {trailing ?? <Ionicons name="chevron-forward" size={16} color={atlasColors.lightOnSurfaceVariant} />}
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress} accessibilityRole="button">{content}</TouchableOpacity>;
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  section: { marginHorizontal: 20, marginBottom: 16 },
  sectionEyebrow: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  card: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    overflow: 'hidden',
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
  listIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  listCopy: { flex: 1, minWidth: 0 },
  listTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  listCaption: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  pill: {
    fontSize: 11,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  fullButton: { width: '100%', marginTop: 16 },
  version: {
    fontSize: 11,
    color: atlasColors.lightOnSurfaceVariant,
    textAlign: 'center',
    marginTop: 16,
  },
});
