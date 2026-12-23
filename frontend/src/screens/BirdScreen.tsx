/**
 * Tela Ficha de ave — reconstruída com base no design de referência Olondjila Atlas.
 *
 * Preserva a lógica de ficha de espécie (catálogo, favoritos, guia de campo) e
 * aplica o visual de referência (cards 40% imagem / 60% metadados, cores
 * cerulean-sky / vermilion-action).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';

import { useAppState, Bird, useCatalogBirds, loadBirdById, DEFAULT_BIRDS } from '../screens';
import { birdPhotoCredit, parseFieldGuide, capitalizeFirstLetter } from './fieldGuideHelpers';
import { checkAdminAccess } from '../services/admin';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function BirdScreen({ birdId }: { birdId?: string }) {
  const { favorites, toggleFavorite } = useAppState();
  const { birds: catalog } = useCatalogBirds();
  const [bird, setBird] = useState<Bird | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'success' | 'not_found' | 'error'>('loading');
  const [toast, setToast] = useState<string | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const audioRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.stopAsync().catch(() => {});
        audioRef.current.unloadAsync().catch(() => {});
      }
    };
  }, []);

  const hideToast = useCallback(() => setToast(null), []);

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
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="A carregar" title="A carregar ficha" />
        <View style={styles.center}>
          <Text style={styles.loadingText}>A carregar ficha…</Text>
        </View>
      </AtlasScreen>
    );
  }

  if (!bird) {
    if (loadState === 'error') {
      return (
        <AtlasScreen style={styles.screen}>
          <AtlasHeader overline="Erro" title="Erro" />
          <View style={styles.emptyState}>
            <Ionicons name="cloud-offline-outline" size={30} color={atlasColors.lightOnSurfaceVariant} />
            <Text style={styles.emptyTitle}>Não foi possível carregar a ficha</Text>
            <Text style={styles.emptyBody}>Sem conexão ou o catálogo não está disponível agora.</Text>
            <AtlasButton label="Tentar de novo" onPress={retry} variant="primary" style={styles.fullButton} />
          </View>
        </AtlasScreen>
      );
    }
    return (
      <AtlasScreen style={styles.screen}>
        <AtlasHeader overline="Não encontrado" title="Ficha não encontrada" />
        <View style={styles.emptyState}>
          <Ionicons name="help-circle-outline" size={30} color={atlasColors.lightOnSurfaceVariant} />
          <Text style={styles.emptyTitle}>Ficha não encontrada</Text>
          <Text style={styles.emptyBody}>Não há registo desta ave nesta ficha.</Text>
          <AtlasButton label="Voltar ao catálogo" onPress={() => router.push('/')} variant="secondary" style={styles.fullButton} />
        </View>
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
  ].filter((fact) => Boolean(fact.value)) as { label: string; value: string }[];

  const summary = [
    resolvedBird.endemic ? 'Espécie endémica de Angola.' : '',
    resolvedBird.habitat ? `Habitat registado: ${resolvedBird.habitat}.` : '',
    conservation ? `Estatuto de conservação: ${conservation}.` : 'Estatuto de conservação não registado.',
  ]
    .filter(Boolean)
    .join(' ');

  const onToggleFavorite = () => {
    toggleFavorite(resolvedBird.id);
    setToast(saved ? 'Removida das favoritas' : 'Guardada nas favoritas');
  };

  const playSong = async () => {
    const audioUrl = resolvedBird.audioUrl;
    if (!audioUrl) {
      Alert.alert(
        'Canto não disponível',
        'Ainda não existem gravações licenciadas para esta espécie. A descrição do canto está na secção «Canto».',
      );
      return;
    }
    try {
      if (audioRef.current) {
        await audioRef.current.stopAsync();
        await audioRef.current.unloadAsync();
      }
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true, isLooping: false },
      );
      audioRef.current = newSound;
      setSound(newSound);
    } catch {
      Alert.alert(
        'Não foi possível reproduzir o áudio',
        'Verifique a conexão e tente novamente mais tarde.',
      );
    }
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
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Guia de espécie"
        title={resolvedBird.name}
        right={
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
            onPress={onToggleFavorite}
            hitSlop={10}
            style={styles.favWrap}
          >
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? atlasColors.vermilionAction : atlasColors.lightOnSurfaceVariant} />
          </TouchableOpacity>
        }
        subtitle={resolvedBird.scientific}
      />

      <View style={styles.heroFull}>
        <Image
          source={(resolvedBird as any).image ?? require('../../assets/turaco.jpg')}
          style={styles.heroFullImage}
          resizeMode="cover"
        />
        <View style={styles.heroFullScrim} />
        <View style={styles.heroFullSunHalo} />
        <View style={styles.heroFullSun} />
        <View style={styles.heroFullCopy}>
          {resolvedBird.endemic ? (
            <View style={styles.heroFullBadge}>
              <Text style={styles.heroFullBadgeText}>Endémica de Angola</Text>
            </View>
          ) : null}
          <Text style={styles.heroFullName}>{resolvedBird.name}</Text>
          <Text style={styles.heroFullScientific}>{resolvedBird.scientific}</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>EM RESUMO</Text>
          <Text style={styles.summaryText}>{summary}</Text>
          <TouchableOpacity onPress={playSong} accessibilityRole="button" accessibilityLabel={resolvedBird.audioUrl ? 'Ouvir o canto da espécie' : 'Ouvir o canto (indisponível)'} style={styles.songButton}>
            <Ionicons name={resolvedBird.audioUrl ? 'play' : 'play-outline'} size={14} color={resolvedBird.audioUrl ? atlasColors.vermilionAction : atlasColors.lightOnSurfaceVariant} />
            <Text style={styles.songText}>Ouvir o canto</Text>
            <Text style={styles.songNote}>{resolvedBird.audioUrl ? 'áudio disponível' : 'áudio em preparação'}</Text>
          </TouchableOpacity>
        </View>

        {facts.length > 0 ? (
          <View style={styles.factGrid}>
            {facts.map((fact) => (
              <View key={fact.label} style={styles.fact}>
                <Text style={styles.factLabel}>{fact.label}</Text>
                <Text style={styles.factValue}>{fact.value}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {resolvedBird.distribution ? (
          <DetailSection label="DISTRIBUIÇÃO" icon="map-outline">
            <Text style={styles.detailText}>{resolvedBird.distribution}</Text>
          </DetailSection>
        ) : null}

        {resolvedBird.orderName || resolvedBird.familyName ? (
          <DetailSection label="TAXONOMIA" icon="git-branch-outline">
            <Text style={styles.detailText}>{[resolvedBird.orderName, resolvedBird.familyName].filter(Boolean).join(' · ')}</Text>
          </DetailSection>
        ) : null}

        {guide.identification || guide.similarities ? (
          <DetailSection label="IDENTIFICAÇÃO" icon="eye-outline">
            {guide.identification ? <Text style={styles.detailText}>{guide.identification}</Text> : null}
            {guide.similarities ? (
              <>
                <Text style={styles.detailSubLabel}>ESPÉCIES SEMELHANTES</Text>
                <Text style={styles.detailText}>{guide.similarities}</Text>
              </>
            ) : null}
          </DetailSection>
        ) : null}

        {resolvedBird.habitat || guide.habits ? (
          <DetailSection label="HABITAT E COMPORTAMENTO" icon="leaf-outline">
            {resolvedBird.habitat ? <Text style={styles.detailText}>{resolvedBird.habitat}</Text> : null}
            {guide.habits ? <Text style={styles.detailText}>{guide.habits}</Text> : null}
          </DetailSection>
        ) : null}

        {guide.diet ? (
          <DetailSection label="ALIMENTAÇÃO" icon="nutrition-outline">
            <Text style={styles.detailText}>{guide.diet}</Text>
          </DetailSection>
        ) : null}

        {guide.voice ? (
          <DetailSection label="CANTO" icon="musical-notes-outline">
            <Text style={styles.detailText}>{guide.voice}</Text>
          </DetailSection>
        ) : null}

        {guide.reproduction ? (
          <DetailSection label="REPRODUÇÃO" icon="egg-outline">
            <Text style={styles.detailText}>{guide.reproduction}</Text>
          </DetailSection>
        ) : null}

        {conservation || guide.status ? (
          <DetailSection label="CONSERVAÇÃO" icon="shield-checkmark-outline">
            <View style={styles.conservationRow}>
              {conservation ? <StatusChip label={conservation} variant="info" /> : null}
              {resolvedBird.endemic ? <StatusChip label="Endémica de Angola" variant="info" /> : null}
            </View>
            {guide.status ? (
              <>
                <Text style={styles.detailSubLabel}>ESTATUTO NO GUIA</Text>
                <Text style={styles.detailText}>{guide.status}</Text>
                <Text style={styles.detailNote}>Avaliação de abundância do guia de campo; não substitui o estatuto de conservação da IUCN.</Text>
              </>
            ) : null}
          </DetailSection>
        ) : null}

        {narrative.length > 0 ? (
          <DetailSection label="LEITURA DE CAMPO" icon="book-outline" editorial>
            <Text style={styles.glossaryHint}>Toca nas palavras sublinhadas para consultar o glossário.</Text>
            {narrative.map((paragraph, index) => (
              <Text key={`field-guide-${index}`} style={styles.narrativeText}>
                {capitalizeFirstLetter(paragraph)}
              </Text>
            ))}
          </DetailSection>
        ) : null}

        {resolvedBird.scientificSource ? (
          <DetailSection label="FONTES" icon="library-outline">
            <Text style={styles.detailText}>{resolvedBird.scientificSource}</Text>
          </DetailSection>
        ) : null}

        <View style={styles.creditBlock}>
          {credit ? <Text style={styles.creditText}>Fotografia: {credit}</Text> : null}
          <Text style={styles.creditText}>
            Informação resumida de guias de campo e da Lista das Aves de Angola. Sempre que um dado não existe na
            fonte, a ficha di-lo em vez de o inventar.
          </Text>
        </View>
      </View>

      {toast ? (
        <View style={styles.toast}>{toast}</View>
      ) : null}
    </AtlasScreen>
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
  return (
    <View style={[styles.detailSection, editorial && styles.detailSectionEditorial]}>
      <View style={styles.detailSectionHead}>
        <Ionicons name={icon} size={14} color={atlasColors.ceruleanSky} />
        <Text style={styles.detailSectionLabel}>{label}</Text>
      </View>
      <View>{children}</View>
    </View>
  );
}

function StatusChip({ label, variant }: { label: string; variant: 'info' }) {
  return (
    <View style={[styles.statusChip, styles.statusChipInfo]}>
      <Text style={styles.statusChipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroFull: {
    height: 300,
    overflow: 'hidden',
    backgroundColor: '#0b1610',
  },
  heroFullImage: { width: '100%', height: '100%' },
  heroFullScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11,22,16,0.46)',
  },
  heroFullSunHalo: {
    position: 'absolute',
    top: 20,
    right: 24,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(240,206,142,0.16)',
  },
  heroFullSun: {
    position: 'absolute',
    top: 29,
    right: 33,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#f3dfae',
  },
  heroFullCopy: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 18,
  },
  heroFullBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(11,22,16,0.72)',
    marginBottom: 8,
  },
  heroFullBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: '#f0ce8e',
  },
  heroFullName: {
    fontFamily: 'serif',
    fontSize: 34,
    lineHeight: 37,
    fontWeight: '700',
    color: '#fbf6ec',
  },
  heroFullScientific: {
    marginTop: 4,
    fontFamily: 'monospace',
    fontSize: 12,
    fontStyle: 'italic',
    color: 'rgba(251,246,236,0.82)',
  },
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 8, fontSize: 12, color: atlasColors.lightOnSurfaceVariant },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 40,
  },
  emptyTitle: { fontFamily: 'serif', fontSize: 20, fontWeight: '600', color: atlasColors.lightOnSurface },
  emptyBody: { fontSize: 12, color: atlasColors.lightOnSurfaceVariant, marginTop: 4, textAlign: 'center', lineHeight: 16 },
  fullButton: { width: '100%', marginTop: 10 },
  favWrap: { padding: 6 },
  heroImageWrap: { marginHorizontal: 20, marginBottom: 8 },
  heroCard: { width: '100%' },
  body: { paddingHorizontal: 20, paddingBottom: 20 },
  summaryCard: {
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  summaryLabel: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 12,
    color: atlasColors.lightOnSurface,
    lineHeight: 18,
    marginBottom: 10,
  },
  songButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  songText: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
  },
  songNote: {
    fontSize: 11,
    color: atlasColors.lightOnSurfaceVariant,
    marginLeft: 4,
  },
  factGrid: { marginTop: 12 },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: atlasColors.lightOutlineVariant,
  },
  factLabel: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    fontWeight: '600',
  },
  factValue: {
    fontSize: 12,
    color: atlasColors.lightOnSurface,
  },
  detailSection: {
    marginTop: 16,
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  detailSectionEditorial: {
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  detailSectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  detailSectionLabel: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  detailText: {
    fontSize: 12,
    color: atlasColors.lightOnSurface,
    lineHeight: 18,
  },
  detailSubLabel: {
    fontFamily: 'monospace',
    fontSize: 10,
    color: atlasColors.lightOnSurfaceVariant,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 10,
    marginBottom: 4,
  },
  detailNote: {
    fontSize: 11,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 4,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  conservationRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusChipInfo: {
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    borderColor: atlasColors.ceruleanSky,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
  },
  glossaryHint: {
    fontSize: 11,
    color: atlasColors.lightOnSurfaceVariant,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  narrativeText: {
    fontSize: 12,
    color: atlasColors.lightOnSurface,
    lineHeight: 18,
    marginBottom: 8,
  },
  creditBlock: {
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  creditText: {
    fontSize: 11,
    color: atlasColors.lightOnSurfaceVariant,
    lineHeight: 16,
  },
  toast: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: atlasColors.lightOnSurface,
    color: atlasColors.white,
    fontSize: 12,
    fontWeight: '600',
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
