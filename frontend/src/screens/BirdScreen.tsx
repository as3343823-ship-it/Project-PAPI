/**
 * Ecrã Ficha de ave — guia de espécie.
 *
 * Preserva a lógica de ficha de espécie (catálogo, favoritos, guia de campo,
 * canto) e usa os tokens semânticos do tema activo. O áudio usa `expo-audio`
 * (o antigo `expo-av` foi substituído). Quando não há fotografia ou dado na
 * fonte, a ficha di-lo em vez de o inventar.
 */
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import { useAppState } from '../state/AppContext';
import { loadBirdById, DEFAULT_BIRDS, type Bird } from '../services/birdCatalog';
import { birdPhotoCredit, parseFieldGuide, capitalizeFirstLetter } from './fieldGuideHelpers';
import { useTextScale } from '../hooks/useTextScale';
import {
  dimensions,
  iconSizes,
  radii,
  spacing,
  typography,
  type ThemePalette,
} from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasIconButton,
  AtlasEmptyState,
  AtlasLoading,
} from '../components/atlas';

export function BirdScreen({ birdId }: { birdId?: string }) {
  return <BirdScreenInner key={birdId ?? 'default'} birdId={birdId} />;
}

function BirdScreenInner({ birdId }: { birdId?: string }) {
  const { favorites, toggleFavorite } = useAppState();
  const [bird, setBird] = useState<Bird | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'success' | 'not_found' | 'error'>(() =>
    (birdId ?? DEFAULT_BIRDS[0]?.id) ? 'loading' : 'not_found',
  );
  const [toast, setToast] = useState<string | null>(null);
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const applyResolved = (resolved: Bird | null) => {
    if (resolved) {
      setBird(resolved);
      setLoadState('success');
    } else {
      setLoadState('not_found');
    }
  };

  useEffect(() => {
    let cancelled = false;
    const targetId = birdId ?? DEFAULT_BIRDS[0]?.id;
    if (!targetId) return;
    loadBirdById(targetId)
      .then((resolved) => {
        if (!cancelled) applyResolved(resolved);
      })
      .catch(() => {
        if (!cancelled) setLoadState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [birdId]);

  const retry = () => {
    const targetId = birdId ?? DEFAULT_BIRDS[0]?.id;
    if (!targetId) {
      setLoadState('not_found');
      return;
    }
    setLoadState('loading');
    setBird(null);
    loadBirdById(targetId)
      .then((resolved) => applyResolved(resolved))
      .catch(() => setLoadState('error'));
  };

  if (loadState === 'loading') {
    return (
      <AtlasScreen>
        <AtlasHeader overline="A carregar" title="A carregar ficha" />
        <AtlasLoading message="A carregar ficha…" />
      </AtlasScreen>
    );
  }

  if (!bird) {
    if (loadState === 'error') {
      return (
        <AtlasScreen>
          <AtlasHeader overline="Erro" title="Erro" />
          <AtlasEmptyState
            icon="cloud-offline-outline"
            title="Não foi possível carregar a ficha"
            body="Sem conexão ou o catálogo não está disponível agora."
            action={
              <AtlasButton label="Tentar de novo" onPress={retry} variant="primary" style={styles.fullButton} />
            }
          />
        </AtlasScreen>
      );
    }
    return (
      <AtlasScreen>
        <AtlasHeader overline="Não encontrado" title="Ficha não encontrada" />
        <AtlasEmptyState
          icon="help-circle-outline"
          title="Ficha não encontrada"
          body="Não há registo desta ave nesta ficha."
          action={
            <AtlasButton
              label="Voltar ao catálogo"
              onPress={() => router.push('/')}
              variant="secondary"
              style={styles.fullButton}
            />
          }
        />
      </AtlasScreen>
    );
  }

  const resolvedBird = bird;
  const saved = favorites.includes(resolvedBird.id);
  const guide = parseFieldGuide(resolvedBird.habitatNotes, resolvedBird.dietNotes);
  const credit = birdPhotoCredit(resolvedBird);
  const conservation = resolvedBird.conservationStatus;
  const facts = [
    { label: 'Conservação', value: conservation || 'Não registado' },
    { label: 'Raridade', value: resolvedBird.rarity || 'Não registada' },
    { label: 'Habitat', value: resolvedBird.habitat },
    { label: 'Endemismo', value: resolvedBird.endemic ? 'Endémica de Angola' : 'Não endémica' },
  ].filter((fact) => Boolean(fact.value));

  const summary = [
    resolvedBird.endemic ? 'Espécie endémica de Angola.' : '',
    resolvedBird.habitat ? `Habitat registado: ${resolvedBird.habitat}.` : '',
    conservation
      ? `Estatuto de conservação: ${conservation}.`
      : 'Estatuto de conservação não registado.',
  ]
    .filter(Boolean)
    .join(' ');

  const onToggleFavorite = () => {
    toggleFavorite(resolvedBird.id);
    setToast(saved ? 'Removida das favoritas' : 'Guardada nas favoritas');
  };

  const narrative = [
    guide.identification,
    guide.similarities,
    guide.habits,
    guide.voice,
    guide.diet,
    guide.reproduction,
    guide.status,
    guide.notes,
    ...guide.paragraphs,
  ].filter((value): value is string => Boolean(value && value.trim()));

  return (
    <AtlasScreen
      overlay={
        toast ? (
          <View pointerEvents="none" style={styles.toastWrap}>
            <View style={[styles.toast, { backgroundColor: c.overlayStrong }]}>
              <Text style={[styles.toastText, { color: c.onImage }, scaled(14, 20)]}>{toast}</Text>
            </View>
          </View>
        ) : undefined
      }
    >
      <AtlasHeader
        overline="Guia de espécie"
        title={resolvedBird.name}
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/explorar'))}
            tone="ghost"
          />
        }
        right={
          <AtlasIconButton
            icon={saved ? 'heart' : 'heart-outline'}
            accessibilityLabel={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            onPress={onToggleFavorite}
            tone="accent"
          />
        }
        subtitle={resolvedBird.scientific}
        subtitleItalic
      />

      <View style={styles.heroFull}>
        {resolvedBird.image ? (
          <Image source={resolvedBird.image} style={styles.heroFullImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroPlaceholder, { backgroundColor: c.surfaceSubtle }]}>
            <Ionicons name="leaf-outline" size={iconSizes.xl} color={c.accentText} />
          </View>
        )}
        <View style={[styles.heroFullScrim, { backgroundColor: c.scrim }]} />
        <View style={styles.heroFullCopy}>
          {resolvedBird.endemic ? (
            <View style={[styles.heroFullBadge, { backgroundColor: c.overlayStrong }]}>
              <Text style={[styles.heroFullBadgeText, { color: c.onImage }, scaled(11, 15)]}>
                Endémica de Angola
              </Text>
            </View>
          ) : null}
          <Text style={[styles.heroFullName, { color: c.onImage }, scaled(32, 38)]} numberOfLines={3}>
            {resolvedBird.name}
          </Text>
          <Text style={[styles.heroFullScientific, { color: c.onImage }, scaled(13, 18)]}>
            {resolvedBird.scientific}
          </Text>
          {resolvedBird.imageCredit ? (
            <Text style={[styles.heroCredit, { color: c.onImage }]} numberOfLines={2}>
              {resolvedBird.imageCredit}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.body}>
        <View style={[styles.summaryCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.summaryLabel, { color: c.accentText }, scaled(12, 16)]}>
            Em resumo
          </Text>
          <Text style={[styles.summaryText, { color: c.ink }, scaled(14, 21)]}>{summary}</Text>
          <SongButton key={resolvedBird.id} url={resolvedBird.audioUrl} />
        </View>

        {facts.length > 0 ? (
          <View style={[styles.factGrid, { borderColor: c.border, backgroundColor: c.surface }]}>
            {facts.map((fact) => (
              <View key={fact.label} style={[styles.fact, { borderBottomColor: c.border }]}>
                <Text style={[styles.factLabel, { color: c.textSecondary }, scaled(13, 18)]}>
                  {fact.label}
                </Text>
                <Text style={[styles.factValue, { color: c.ink }, scaled(14, 20)]}>
                  {fact.value}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {resolvedBird.distribution ? (
          <DetailSection label="Distribuição" icon="map-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
              {resolvedBird.distribution}
            </Text>
          </DetailSection>
        ) : null}

        {resolvedBird.orderName || resolvedBird.familyName ? (
          <DetailSection label="Taxonomia" icon="git-branch-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
              {[resolvedBird.orderName, resolvedBird.familyName].filter(Boolean).join(' · ')}
            </Text>
          </DetailSection>
        ) : null}

        {guide.identification || guide.similarities ? (
          <DetailSection label="Identificação" icon="eye-outline">
            {guide.identification ? (
              <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
                {guide.identification}
              </Text>
            ) : null}
            {guide.similarities ? (
              <>
                <Text style={[styles.detailSubLabel, { color: c.textSecondary }, scaled(12, 16)]}>
                  Espécies semelhantes
                </Text>
                <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
                  {guide.similarities}
                </Text>
              </>
            ) : null}
          </DetailSection>
        ) : null}

        {resolvedBird.habitat || guide.habits ? (
          <DetailSection label="Habitat e comportamento" icon="leaf-outline">
            {resolvedBird.habitat ? (
              <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
                {resolvedBird.habitat}
              </Text>
            ) : null}
            {guide.habits ? (
              <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>{guide.habits}</Text>
            ) : null}
          </DetailSection>
        ) : null}

        {guide.diet ? (
          <DetailSection label="Alimentação" icon="nutrition-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>{guide.diet}</Text>
          </DetailSection>
        ) : null}

        {guide.voice ? (
          <DetailSection label="Canto" icon="musical-notes-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>{guide.voice}</Text>
          </DetailSection>
        ) : null}

        {guide.reproduction ? (
          <DetailSection label="Reprodução" icon="egg-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
              {guide.reproduction}
            </Text>
          </DetailSection>
        ) : null}

        {conservation || guide.status || resolvedBird.endemic ? (
          <DetailSection label="Conservação" icon="shield-checkmark-outline">
            <View style={styles.conservationRow}>
              {conservation ? <StatusChip label={conservation} /> : null}
              {resolvedBird.endemic ? <StatusChip label="Endémica de Angola" /> : null}
            </View>
            {guide.status ? (
              <>
                <Text style={[styles.detailSubLabel, { color: c.textSecondary }, scaled(12, 16)]}>
                  Estatuto no guia
                </Text>
                <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
                  {guide.status}
                </Text>
                <Text style={[styles.detailNote, { color: c.textSecondary }, scaled(12, 18)]}>
                  Avaliação de abundância do guia de campo; não substitui o estatuto de conservação da IUCN.
                </Text>
              </>
            ) : null}
          </DetailSection>
        ) : null}

        {narrative.length > 0 ? (
          <DetailSection label="Leitura de campo" icon="book-outline" editorial>
            <Text style={[styles.glossaryHint, { color: c.textSecondary }, scaled(13, 19)]}>
              Texto extraído do guia de campo registado para esta espécie.
            </Text>
            {narrative.map((paragraph, index) => (
              <Text
                key={`field-guide-${index}`}
                style={[styles.narrativeText, { color: c.ink }, scaled(14, 21)]}
              >
                {capitalizeFirstLetter(paragraph)}
              </Text>
            ))}
          </DetailSection>
        ) : null}

        {resolvedBird.scientificSource ? (
          <DetailSection label="Fontes" icon="library-outline">
            <Text style={[styles.detailText, { color: c.ink }, scaled(14, 21)]}>
              {resolvedBird.scientificSource}
            </Text>
          </DetailSection>
        ) : null}

        <View style={[styles.creditBlock, { backgroundColor: c.surface, borderColor: c.border }]}>
          {credit ? (
            <Text style={[styles.creditText, { color: c.textSecondary }, scaled(13, 19)]}>
              Fotografia: {credit}
            </Text>
          ) : null}
          <Text style={[styles.creditText, { color: c.textSecondary }, scaled(13, 19)]}>
            Informação resumida de guias de campo e da Lista das Aves de Angola. Sempre que um dado não existe na
            fonte, a ficha di-lo em vez de o inventar.
          </Text>
        </View>
      </View>
    </AtlasScreen>
  );
}

function SongButton({ url }: { url?: string }) {
  const player = useAudioPlayer(url ?? null);
  const status = useAudioPlayerStatus(player);
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const onPress = () => {
    if (!url) {
      Alert.alert(
        'Canto não disponível',
        'Ainda não existem gravações licenciadas para esta espécie. A descrição do canto está na secção «Canto».',
      );
      return;
    }
    try {
      if (status.playing) {
        player.pause();
        return;
      }
      if (
        status.didJustFinish ||
        (status.duration > 0 && status.currentTime >= status.duration - 0.05)
      ) {
        player.seekTo(0);
      }
      player.play();
    } catch {
      Alert.alert(
        'Não foi possível reproduzir o áudio',
        'Verifique a conexão e tente novamente mais tarde.',
      );
    }
  };

  const label = !url
    ? 'Ouvir o canto (indisponível)'
    : status.playing
      ? 'Pausar o canto'
      : 'Ouvir o canto';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.songButton,
        { borderColor: c.borderStrong, backgroundColor: c.surfaceSubtle },
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={status.playing ? 'pause' : url ? 'play' : 'play-outline'}
        size={18}
        color={url ? c.accentText : c.textSecondary}
      />
      <Text style={[styles.songText, { color: c.ink }, scaled(14, 20)]}>{label}</Text>
      <Text style={[styles.songNote, { color: c.textSecondary }, scaled(12, 17)]}>
        {url ? 'áudio disponível' : 'em preparação'}
      </Text>
    </Pressable>
  );
}

function DetailSection({
  label,
  icon,
  children,
  editorial = false,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
  editorial?: boolean;
}) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <View
      style={[
        styles.detailSection,
        {
          backgroundColor: editorial ? c.surfaceSubtle : c.surface,
          borderColor: c.border,
        },
      ]}
    >
      <View style={styles.detailSectionHead}>
        <Ionicons name={icon} size={iconSizes.sm} color={c.accentText} />
        <Text style={[styles.detailSectionLabel, { color: c.accentText }, scaled(12, 16)]}>
          {label}
        </Text>
      </View>
      <View style={styles.detailSectionBody}>{children}</View>
    </View>
  );
}

function StatusChip({ label }: { label: string }) {
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <View
      style={[
        styles.statusChip,
        { borderColor: c.accentText, backgroundColor: c.surfaceSubtle },
      ]}
    >
      <Text style={[styles.statusChipText, { color: c.accentText }, scaled(12, 16)]}>{label}</Text>
    </View>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    heroFull: {
      height: 280,
      overflow: 'hidden',
      backgroundColor: c.surfaceSubtle,
    },
    heroFullImage: { width: '100%', height: '100%' },
    heroPlaceholder: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroFullScrim: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    heroFullCopy: {
      position: 'absolute',
      left: dimensions.screenGutter,
      right: dimensions.screenGutter,
      bottom: spacing.base,
    },
    heroFullBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      marginBottom: spacing.sm,
    },
    heroFullBadgeText: {
      fontWeight: typography.weight.bold,
      letterSpacing: 0.7,
      textTransform: 'uppercase',
    },
    heroFullName: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    heroFullScientific: {
      marginTop: spacing.xs,
      fontFamily: typography.family.display,
      fontStyle: 'italic',
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    heroCredit: {
      marginTop: spacing.xs,
      fontSize: 11,
      lineHeight: 15,
      fontFamily: typography.family.ui,
      textShadowColor: 'rgba(0,0,0,0.55)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
    body: {
      paddingHorizontal: dimensions.screenGutter,
      paddingTop: spacing.base,
      paddingBottom: spacing.xl,
    },
    fullButton: { width: '100%', marginTop: spacing.sm },
    summaryCard: {
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
    },
    summaryLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: spacing.xs,
    },
    summaryText: {
      fontFamily: typography.family.ui,
      marginBottom: spacing.md,
    },
    songButton: {
      minHeight: dimensions.minTouchTarget,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.sm,
      borderWidth: 1,
    },
    pressed: { opacity: 0.85 },
    songText: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
    },
    songNote: {
      fontFamily: typography.family.ui,
    },
    factGrid: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
    },
    fact: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
    factLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    factValue: {
      fontFamily: typography.family.ui,
      flexShrink: 1,
      textAlign: 'right',
    },
    detailSection: {
      marginTop: spacing.base,
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
    },
    detailSectionHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    detailSectionLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      flexShrink: 1,
    },
    detailSectionBody: { gap: spacing.xs },
    detailText: {
      fontFamily: typography.family.ui,
    },
    detailSubLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginTop: spacing.sm,
      marginBottom: 2,
    },
    detailNote: {
      fontFamily: typography.family.ui,
      fontStyle: 'italic',
      marginTop: spacing.xs,
    },
    conservationRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    statusChip: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: radii.pill,
      borderWidth: 1,
    },
    statusChipText: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
    },
    glossaryHint: {
      fontFamily: typography.family.ui,
      fontStyle: 'italic',
      marginBottom: spacing.xs,
    },
    narrativeText: {
      fontFamily: typography.family.ui,
    },
    creditBlock: {
      marginTop: spacing.base,
      padding: spacing.md,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      gap: spacing.xs,
    },
    creditText: {
      fontFamily: typography.family.ui,
    },
    toastWrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: spacing.xxl,
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
    },
    toast: {
      paddingHorizontal: spacing.base,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
    },
    toastText: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
      textAlign: 'center',
    },
  });
