import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

import { useAppState } from '../state/AppContext';
import { loadBirdById, DEFAULT_BIRDS, type Bird } from '../services/birdCatalog';
import { parseFieldGuide } from './fieldGuideHelpers';
import { useTextScale } from '../hooks/useTextScale';
import { spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemedStyles } from '../design-system/useThemedStyles';
import { AtlasScreen, AtlasHeader, AtlasButton, AtlasIconButton, AtlasEmptyState, AtlasLoading } from '../components/atlas';
import { BirdPhotoGallery } from '../components/BirdPhotoGallery';
import { FieldGuidePhotoText } from '../components/FieldGuideText';
import { sheetPhotos, sheetRecording, sheetReferences, type SheetReference } from '../content/birdSheetMedia';

const MISSING = 'Não disponível';

export function BirdScreen({ birdId }: { birdId?: string }) {
  return <BirdScreenInner key={birdId ?? 'default'} birdId={birdId} />;
}

function BirdScreenInner({ birdId }: { birdId?: string }) {
  const target = birdId === 'turaco'
    ? DEFAULT_BIRDS.find((bird) => bird.scientific === 'Tauraco erythrolophus')?.id
    : birdId ?? DEFAULT_BIRDS[0]?.id;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; bird: Bird | null; error?: boolean }>();

  useEffect(() => {
    if (!target) return;
    let active = true;
    loadBirdById(target).then(
      (bird) => { if (active) setResult({ attempt, bird }); },
      () => { if (active) setResult({ attempt, bird: null, error: true }); },
    );
    return () => { active = false; };
  }, [target, attempt]);

  if (target && result?.attempt !== attempt) {
    return <AtlasScreen><AtlasLoading message="A carregar ficha…" /></AtlasScreen>;
  }
  if (!result?.bird) {
    const failed = result?.error;
    return (
      <AtlasScreen>
        <AtlasEmptyState
          icon={failed ? 'cloud-offline-outline' : 'help-circle-outline'}
          title={failed ? 'Não foi possível carregar a ficha' : 'Ficha não encontrada'}
          body={failed ? 'Verifique a ligação e tente novamente.' : 'Não há registo desta ave no catálogo.'}
          action={<AtlasButton label={failed ? 'Tentar novamente' : 'Voltar ao catálogo'}
            onPress={() => failed ? setAttempt((value) => value + 1) : router.replace('/explorar')} />}
        />
      </AtlasScreen>
    );
  }
  return <BirdSheet bird={result.bird} />;
}

function BirdSheet({ bird }: { bird: Bird }) {
  const { favorites, toggleFavorite } = useAppState();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const saved = favorites.includes(bird.id);
  const guide = parseFieldGuide(bird.habitatNotes, bird.dietNotes);
  const sourced = Boolean(bird.scientificSource?.trim());
  const habitat = sourced && bird.habitat !== 'Hábitat não registado' ? bird.habitat : MISSING;
  const habitatRefs = sourced ? sheetReferences(bird, 'habitat') : [];
  const dietRefs = sourced ? sheetReferences(bird, 'diet') : [];
  const recording = sheetRecording(bird);
  const reading = [guide.notes, ...guide.paragraphs].filter(Boolean);

  return (
    <AtlasScreen scroll={false}>
      <AtlasHeader
        overline="Guia de espécie"
        title={bird.name}
        subtitle={sourced ? bird.scientific : MISSING}
        subtitleItalic={sourced && bird.scientific !== MISSING}
        left={<AtlasIconButton icon="arrow-back" accessibilityLabel="Voltar" tone="ghost"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/explorar')} />}
        right={<AtlasIconButton icon={saved ? 'heart' : 'heart-outline'} tone="accent"
          accessibilityLabel={saved ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
          onPress={() => toggleFavorite(bird.id)} />}
      />
      <View testID="bird-split" style={styles.split}>
        <BirdPhotoGallery name={bird.name} photos={sheetPhotos(bird)} />
        <ScrollView testID="bird-info-pane" style={styles.information} contentContainerStyle={styles.reading}
          keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="never">
          <Topic title="Habitat" text={habitat} references={habitatRefs} />
          <Topic title="Alimentação" text={sourced ? guide.diet || MISSING : MISSING} references={dietRefs} />
          <Topic title="Identificação" text={guide.identification} />
          <Topic title="Espécies semelhantes" text={guide.similarities} />
          <Topic title="Distribuição" text={sourced ? bird.distribution || MISSING : MISSING} />
          <Topic title="Raridade" text={sourced ? bird.rarity || guide.status || MISSING : MISSING} />
          <Topic title="Conservação" text={sourced ? bird.conservationStatus || MISSING : MISSING} />
          {sourced && bird.endemic ? <Topic title="Endemismo" text="Endémica de Angola" /> : null}
          <Topic title="Taxonomia" text={[bird.orderName, bird.familyName].filter(Boolean).join(' · ')} />
          <Topic title="Comportamento" text={guide.habits} />
          <Topic title="Canto" text={guide.voice || MISSING}>
            {recording ? <SongButton recording={recording} /> : null}
          </Topic>
          <Topic title="Reprodução" text={guide.reproduction} />
          {reading.length ? (
            <Topic title="Leitura de campo">
              {reading.map((paragraph, i) => <Text key={i} style={[styles.body, scaled(14, 21)]}>{paragraph}</Text>)}
            </Topic>
          ) : null}
          <Topic title="Fontes" text={bird.scientificSource || MISSING} />
        </ScrollView>
      </View>
    </AtlasScreen>
  );
}

function Topic({ title, text, references, children }: {
  title: string;
  text?: string;
  references?: SheetReference[];
  children?: React.ReactNode;
}) {
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  if (!text && !children) return null;
  return (
    <View style={styles.topic}>
      <Text accessibilityRole="header" style={[styles.heading, scaled(16, 21)]}>{title}</Text>
      {text && (references?.length
        ? <FieldGuidePhotoText text={text} references={references} style={[styles.body, scaled(14, 21)]} />
        : <Text style={[styles.body, scaled(14, 21)]}>{text}</Text>)}
      {children}
    </View>
  );
}

function SongButton({ recording }: { recording: NonNullable<ReturnType<typeof sheetRecording>> }) {
  const player = useAudioPlayer(recording.url);
  const status = useAudioPlayerStatus(player);
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  return (
    <>
      <AtlasButton label={status.playing ? 'Pausar canto' : 'Ouvir canto'} variant="secondary"
        onPress={async () => {
          try {
            if (status.playing) { player.pause(); return; }
            if (status.didJustFinish || (status.duration > 0 && status.currentTime >= status.duration - 0.05)) {
              await player.seekTo(0);
            }
            player.play();
          } catch {
            Alert.alert('Não foi possível reproduzir o áudio');
          }
        }} />
      <Text style={[styles.body, scaled(12, 17)]}>{recording.credit} · {recording.license}{'\n'}{recording.sourceUrl}</Text>
    </>
  );
}

const createStyles = (c: ThemePalette) => StyleSheet.create({
  split: { flex: 1, minHeight: 0, flexDirection: 'row' },
  information: { flex: 0, width: '50%', height: '100%', minWidth: 0, backgroundColor: c.paper, borderLeftColor: c.borderStrong, borderLeftWidth: StyleSheet.hairlineWidth },
  reading: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  topic: { gap: spacing.xs, paddingVertical: spacing.md, borderBottomColor: c.border, borderBottomWidth: StyleSheet.hairlineWidth },
  heading: { color: c.accentText, fontFamily: typography.family.display, fontWeight: typography.weight.bold },
  body: { color: c.ink },
});
