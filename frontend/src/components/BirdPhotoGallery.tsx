import React, { useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AtlasIconButton } from './atlas';
import type { SheetPhoto } from '../content/birdSheetMedia';
import { dimensions, iconSizes, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useReducedMotion } from '../design-system/useReducedMotion';
import { useThemedStyles } from '../design-system/useThemedStyles';
import { useTextScale } from '../hooks/useTextScale';

export function PhotoAttribution({ photo }: { photo: SheetPhoto }) {
  const { scaled } = useTextScale();
  const { styles } = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Fonte da fotografia: ${photo.credit}, ${photo.license}`}
      style={styles.attribution}
      onPress={() => { void Linking.openURL(photo.sourceUrl).catch(() => undefined); }}
    >
      <Text style={[styles.credit, scaled(12, 17)]}>{photo.credit} · {photo.license}</Text>
    </Pressable>
  );
}

export function BirdPhotoGallery({ photos, name }: { photos: SheetPhoto[]; name: string }) {
  const { c, styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const reduced = useReducedMotion();
  const rail = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [frame, setFrame] = useState({ width: 0, height: 0, initialOffset: 0 });
  const { width, height, initialOffset } = frame;
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);
  const current = photos[index];
  const counterLabel = current && !failed.includes(current.sourceUrl)
    ? `${index + 1} / 3`
    : `${index + 1} / 3 · em falta`;

  const go = (target: number) => {
    const next = Math.max(0, Math.min(2, target));
    rail.current?.scrollTo({ x: next * width, animated: !reduced });
    setIndex(next);
  };

  return (
    <View testID="bird-photo-pane" style={styles.pane}>
      <View style={styles.rail} onLayout={({ nativeEvent }) => {
        const { width: nextWidth, height: nextHeight } = nativeEvent.layout;
        setFrame((previous) => previous.width === nextWidth && previous.height === nextHeight
          ? previous
          : { width: nextWidth, height: nextHeight, initialOffset: nextWidth !== previous.width ? index * nextWidth : previous.initialOffset });
      }}>
      {width > 0 && height > 0 ? (
        <ScrollView
          key={width}
          ref={rail}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          style={{ width, height }}
          contentOffset={{ x: initialOffset, y: 0 }}
          onMomentumScrollEnd={({ nativeEvent }) => {
            setIndex(Math.max(0, Math.min(2, Math.round(nativeEvent.contentOffset.x / width))));
          }}
          onScroll={({ nativeEvent }) => {
            setIndex(Math.max(0, Math.min(2, Math.round(nativeEvent.contentOffset.x / width))));
          }}
          scrollEventThrottle={32}
        >
          {[0, 1, 2].map((position) => {
            const photo = photos[position];
            return (
              <View
                key={position}
                style={[styles.slide, { width, height }]}
                aria-hidden={position !== index}
                importantForAccessibility={position === index ? 'auto' : 'no-hide-descendants'}
              >
                {photo && !failed.includes(photo.sourceUrl) ? (
                  <Image
                    accessibilityLabel={`${name}. ${photo.caption}`}
                    source={photo.source}
                    style={[styles.image, { width, height }]}
                    resizeMode="contain"
                    onError={() => setFailed((previous) => [...previous, photo.sourceUrl])}
                  />
                ) : (
                  <View style={styles.empty}>
                    <Ionicons name="image-outline" size={iconSizes.lg} color={c.textSecondary} />
                    <Text style={[styles.caption, scaled(14, 20)]}>
                      {photo ? 'Não foi possível carregar a fotografia' : 'Fotografia não disponível'}
                    </Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      ) : null}
      </View>
      <View style={styles.context}>
        <View style={styles.controls}>
          <AtlasIconButton icon="chevron-back" accessibilityLabel="Fotografia anterior" onPress={() => go(index - 1)} disabled={index === 0} />
          <Text style={[styles.counter, scaled(12, 17)]} accessibilityLiveRegion="polite">
            {counterLabel}
          </Text>
          <AtlasIconButton icon="chevron-forward" accessibilityLabel="Fotografia seguinte" onPress={() => go(index + 1)} disabled={index === 2} />
        </View>
        {current && !failed.includes(current.sourceUrl) ? (
          <>
            <Text style={[styles.caption, scaled(12, 17)]}>{current.caption}</Text>
            <PhotoAttribution photo={current} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const createStyles = (c: ThemePalette) => StyleSheet.create({
  pane: { width: '50%', height: '100%', minWidth: 0, backgroundColor: c.surfaceSubtle },
  rail: { flex: 1, minHeight: 0 },
  slide: { justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  empty: { alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm },
  context: { gap: spacing.xs, padding: spacing.sm, backgroundColor: c.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.borderStrong },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counter: { color: c.accentText, fontWeight: typography.weight.bold, fontVariant: ['tabular-nums'] },
  caption: { color: c.ink, textAlign: 'center' },
  attribution: { minHeight: dimensions.minTouchTarget, justifyContent: 'center' },
  credit: { color: c.linkText, textDecorationLine: 'underline', textAlign: 'center' },
});
