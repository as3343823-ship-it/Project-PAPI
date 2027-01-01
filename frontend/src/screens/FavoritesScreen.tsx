/**
 * Ecrã Favoritas — lista de aves guardadas pelo observador.
 *
 * Preserva a lógica de favoritos (catálogo + sincronização com Supabase) e usa
 * os tokens semânticos do tema activo. Nunca substitui a foto da espécie por
 * uma imagem de outra ave.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { useAppState } from '../state/AppContext';
import { useCatalogBirds } from '../hooks/useCatalogBirds';
import { useTextScale } from '../hooks/useTextScale';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
  AtlasFilterChip,
  AtlasIconButton,
  AtlasEmptyState,
  AtlasLoading,
} from '../components/atlas';

const FILTERS: { id: string; label: string }[] = [
  { id: 'Todas', label: 'Todas' },
  { id: 'Endémicas', label: 'Endémicas' },
  { id: 'Outras', label: 'Outras' },
];

export function FavoritesScreen() {
  const { favorites } = useAppState();
  const { status } = useAppAuth();
  const { birds: catalog } = useCatalogBirds();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [filter, setFilter] = useState('Todas');

  useEffect(() => {
    if (status === 'signed_out') router.replace('/login');
  }, [status]);

  if (status === 'loading') {
    return (
      <AtlasScreen>
        <AtlasHeader overline="Sessão" title="Favoritas" />
        <AtlasLoading message="A carregar sessão…" />
      </AtlasScreen>
    );
  }
  if (status !== 'signed_in') {
    return (
      <AtlasScreen>
        <AtlasHeader overline="Acesso" title="Favoritas" />
        <AtlasEmptyState
          icon="heart-outline"
          title="Início de sessão necessário"
          body="Inicia sessão para ver os teus favoritos."
          action={
            <AtlasButton
              label="Entrar"
              onPress={() => router.push('/login')}
              variant="primary"
              style={styles.fullButton}
            />
          }
        />
      </AtlasScreen>
    );
  }

  const savedBirds = catalog.filter((bird) => favorites.includes(bird.id));
  const visible =
    filter === 'Todas'
      ? savedBirds
      : savedBirds.filter((bird) => (filter === 'Endémicas' ? bird.endemic : !bird.endemic));

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="As minhas listas"
        title="Favoritas"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}
            tone="ghost"
          />
        }
        right={
          <AtlasIconButton
            icon="add"
            accessibilityLabel="Explorar catálogo para adicionar favoritos"
            onPress={() => router.push('/explorar')}
            tone="accent"
          />
        }
        subtitle={`${savedBirds.length} espécie${savedBirds.length === 1 ? '' : 's'} guardada${savedBirds.length === 1 ? '' : 's'} para consultar em campo.`}
      />

      <View style={styles.content}>
        <View style={styles.chipsRow}>
          {FILTERS.map((item) => {
            const selected = filter === item.id;
            return (
              <AtlasFilterChip
                key={item.id}
                label={item.label}
                selected={selected}
                variant="action"
                onPress={() => setFilter(item.id)}
              />
            );
          })}
        </View>

        <View style={styles.listSection}>
          {visible.map((bird) => (
            <AtlasSpeciesCard
              key={bird.id}
              imageSource={bird.image}
              imageCredit={bird.imageCredit}
              badge={bird.endemic ? 'Endémica' : undefined}
              name={bird.name}
              scientific={bird.scientific}
              description={bird.habitat}
              status="Guardada"
              onPress={() => router.push(`/ficha-ave/${bird.id}`)}
            />
          ))}
          {visible.length === 0 ? (
            <AtlasEmptyState
              icon="bookmark-outline"
              title="Ainda sem espécies nesta lista"
              body="Explora o catálogo e toca no coração para guardar as aves que queres consultar."
              action={
                <AtlasButton
                  label="Explorar o catálogo"
                  onPress={() => router.push('/explorar')}
                  variant="primary"
                  style={styles.fullButton}
                />
              }
            />
          ) : null}
        </View>

        <View style={[styles.tipCard, { backgroundColor: c.surfaceSubtle, borderColor: c.border }]}>
          <View style={styles.tipHeader}>
            <Ionicons name="list-outline" size={18} color={c.accentText} />
            <Text style={[styles.tipTitle, { color: c.ink }, scaled(15, 20)]}>Listas de campo</Text>
          </View>
          <Text style={[styles.tipBody, { color: c.textSecondary }, scaled(13, 19)]}>
            Guarda as espécies de cada saída e usa o catálogo para confirmar nomes, habitat e estatuto antes de partir.
          </Text>
        </View>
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
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      marginBottom: spacing.base,
    },
    listSection: {},
    fullButton: { width: '100%', marginTop: spacing.sm },
    tipCard: {
      marginTop: spacing.base,
      padding: spacing.base,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
    },
    tipHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
      minWidth: 0,
    },
    tipTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      flexShrink: 1,
    },
    tipBody: {
      fontFamily: typography.family.ui,
    },
  });
