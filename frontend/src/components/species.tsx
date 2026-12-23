import React, { useEffect, useState } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Bird } from '../services/birdCatalog';
import { motion } from '../design-system/tokens';
import { useThemePalette } from '../design-system/useThemedStyles';
import { useReducedMotion } from '../design-system/useReducedMotion';

const AnimatedImage = Animated.createAnimatedComponent(Image);

const PHOTOGRAPHY: { match: string[]; source: number; credit: string }[] = [
  {
    match: ['tauraco erythrolophus', 'turaco de angola'],
    source: require('../../assets/turaco.jpg'),
    credit: 'Irene / iNaturalist · CC0 1.0 · Wikimedia Commons',
  },
  {
    match: ['haliaeetus vocifer', 'aguia-pesqueira', 'águia-pesqueira'],
    source: require('../../assets/aguia-pescareira.jpg'),
    credit:
      'Derek Keats · CC BY-SA 4.0 · Wikimedia Commons — referência da espécie, não registo em Angola',
  },
];

const SILHOUETTES = [
  require('../../image/aves.png'),
  require('../../image/aves (1).png'),
  require('../../image/aves (2).png'),
  require('../../image/gaivota-voando-em-forma - Cópia.png'),
  require('../../image/forma-de-passaro-grande-voando - Cópia.png'),
  require('../../image/forma-de-passaro-garca-voando - Cópia.png'),
];

/** Placas editoriais: fundo quente, silhueta local e um acento da paleta. */
const PLATES = [
  { background: '#e9e0c6', tint: '#2f5d45', accent: '#c9963a' },
  { background: '#f0e1c2', tint: '#8a4b33', accent: '#6f8f4d' },
  { background: '#dfe9d2', tint: '#1b4a38', accent: '#a94b34' },
  { background: '#e6dcc2', tint: '#3f6a52', accent: '#a94b34' },
  { background: '#f1e4c6', tint: '#5c5420', accent: '#3f8793' },
  { background: '#e8dfd0', tint: '#23523d', accent: '#c9963a' },
];

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }
  return result;
}

export function resolveBirdPhoto(bird: Bird): { source: number | { uri: string }; credit: string | null } | null {
  if (bird.image) {
    return { source: bird.image, credit: bird.imageCredit ?? null };
  }
  const haystack = normalize(`${bird.name} ${bird.scientific}`);
  const entry = PHOTOGRAPHY.find((item) => item.match.some((term) => haystack.includes(normalize(term))));
  return entry ? { source: entry.source, credit: bird.imageCredit ?? entry.credit } : null;
}

export function birdPhotoCredit(bird: Bird): string | null {
  return resolveBirdPhoto(bird)?.credit ?? null;
}

export type ConservationVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function conservationVariant(status?: string | null): ConservationVariant {
  const value = normalize(status ?? '');
  if (!value) return 'neutral';
  if (value.includes('pouco preocupante') || value.includes('comum')) return 'success';
  if (value.includes('quase ameac') || value.includes('vulneravel') || value.includes('pouco comum')) {
    return 'warning';
  }
  if (value.includes('perigo') || value.includes('critic')) return 'danger';
  if (value.includes('dados insuficientes')) return 'info';
  return 'neutral';
}

/**
 * Fotografia com uma entrada curta em fade assim que carrega. Nunca anima em
 * contínuo e respeita movimento reduzido (mostra de imediato).
 */
function FadeInPhoto({
  source,
  style,
}: {
  source: number | { uri: string };
  style?: StyleProp<ImageStyle>;
}) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(reduced ? 1 : 0));
  const [loaded, setLoaded] = useState(reduced);

  useEffect(() => {
    if (!loaded || reduced) {
      if (reduced) opacity.setValue(1);
      return;
    }
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion.duration.standard,
      easing: motion.easing.out,
      useNativeDriver: true,
    }).start();
  }, [loaded, opacity, reduced]);

  return (
    <AnimatedImage
      source={source}
      style={[styles.photo, style, { opacity }]}
      resizeMode="cover"
      onLoad={() => setLoaded(true)}
      onLoadEnd={() => setLoaded(true)}
    />
  );
}

/**
 * Representação visual de uma ave. Usa a fotografia real quando existe
 * (`bird.image` ou o registo local licenciado); caso contrário apresenta uma
 * placa ilustrada com as silhuetas de `frontend/image/`. Nunca apresenta uma
 * fotografia genérica como se fosse a espécie.
 */
export function SpeciesArt({
  bird,
  style,
  imageStyle,
  markSize = 14,
}: {
  bird: Bird;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  markSize?: number;
}) {
  const c = useThemePalette();
  const photo = resolveBirdPhoto(bird);
  const seed = hash(`${bird.id}-${bird.name}`);
  const plate = PLATES[seed % PLATES.length];
  const silhouette = SILHOUETTES[(seed >>> 3) % SILHOUETTES.length];
  const rotate = ((seed >>> 7) % 9) - 4;

  if (photo) {
    return (
      <View style={[styles.frame, { backgroundColor: c.surfaceSubtle }, style]}>
        <FadeInPhoto source={photo.source} style={imageStyle} />
        <View pointerEvents="none" style={styles.photoVignette} />
      </View>
    );
  }

  return (
    <View style={[styles.frame, { backgroundColor: plate.background }, style]}>
      <View
        style={[
          styles.blob,
          {
            backgroundColor: plate.accent,
            top: '-20%',
            right: '-26%',
            width: '84%',
            aspectRatio: 1,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: plate.tint,
            bottom: '-28%',
            left: '-20%',
            width: '70%',
            aspectRatio: 1,
          },
        ]}
      />
      <Image
        source={silhouette}
        resizeMode="contain"
        style={[styles.silhouette, { tintColor: plate.tint, transform: [{ rotate: `${rotate}deg` }] }, imageStyle]}
      />
      <View pointerEvents="none" style={styles.plateRule} />
      <View style={[styles.plateMark, { backgroundColor: plate.accent }]}>
        <MaterialCommunityIcons name="leaf" size={markSize} color={plate.background} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  photoVignette: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'transparent',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(8,28,21,0.14)',
  },
  blob: { position: 'absolute', borderRadius: 999, opacity: 0.14 },
  silhouette: { position: 'absolute', width: '64%', height: '64%', left: '18%', top: '18%', opacity: 0.9 },
  plateRule: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(23,33,27,0.12)',
  },
  plateMark: {
    position: 'absolute',
    right: 9,
    bottom: 12,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.92,
  },
});
