import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import {
  ModalPanel,
  radii,
  spacing,
  typography,
  useThemedStyles,
  type ThemePalette,
} from '../design-system';
import { splitGlossaryTerms, type GlossaryEntry } from '../content/glossary';
import { useTextScale } from '../hooks/useTextScale';
import type { SheetReference } from '../content/birdSheetMedia';
import { PhotoAttribution } from './BirdPhotoGallery';

type FieldGuideTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
  termStyle?: StyleProp<TextStyle>;
};

/**
 * Texto de ficha com termos do glossário tocáveis. O texto é sempre o da
 * fonte; o componente só acrescenta a interacção e o painel de definição.
 * Os termos usam a cor de destaque do tema activo com sublinhado tracejado.
 */
export function FieldGuideText({ text, style, termStyle }: FieldGuideTextProps) {
  const [active, setActive] = useState<{ entry: GlossaryEntry; source: string } | null>(null);
  const segments = useMemo(() => splitGlossaryTerms(text), [text]);
  const activeEntry = active?.source === text ? active.entry : null;
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  return (
    <>
      <Text style={style}>
        {segments.map((segment, index) =>
          segment.entry ? (
            <Text
              key={`term-${index}-${segment.entry.id}`}
              style={[styles.term, termStyle]}
              onPress={() => {
                if (segment.entry) setActive({ entry: segment.entry, source: text });
              }}
              accessibilityRole="button"
              accessibilityLabel={`${segment.text}. Definição de ${segment.entry.term}`}
              accessibilityHint="Abre o glossário de campo com esta definição."
            >
              {segment.text}
            </Text>
          ) : (
            <Text key={`text-${index}`}>{segment.text}</Text>
          ),
        )}
      </Text>

      <ModalPanel
        visible={activeEntry !== null}
        onRequestClose={() => setActive(null)}
        title="Glossário de campo"
      >
        {activeEntry ? (
          <View style={styles.glossary}>
            <Text style={[styles.category, scaled(11, 15)]}>{activeEntry.category}</Text>
            <Text style={[styles.termTitle, scaled(22, 28)]}>{activeEntry.term}</Text>
            <Text style={[styles.definition, scaled(15, 22)]}>{activeEntry.definition}</Text>
            <View style={styles.note}>
              <Text style={[styles.noteText, scaled(12, 17)]}>
                Definição geral de ornitologia. Confirma sempre os dados da espécie nas fontes
                indicadas na ficha.
              </Text>
            </View>
          </View>
        ) : null}
      </ModalPanel>
    </>
  );
}

/** Only curatorial matches with an attributed photo are styled as blue references. */
export function FieldGuidePhotoText({ text, references, style }: {
  text: string;
  references: SheetReference[];
  style?: StyleProp<TextStyle>;
}) {
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [active, setActive] = useState<{ term: string; photo: SheetReference } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const hoverPoint = useRef<{ x: number; y: number } | null>(null);
  const matches = useMemo(() => {
    const entries = references.flatMap((photo) => photo.terms.map((term) => [term.toLowerCase(), photo] as const));
    if (!entries.length) return [];
    const byTerm = new Map(entries);
    const pattern = [...byTerm.keys()].sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    return Array.from(text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, 'giu')))
      .map((match) => ({ start: match.index, term: match[0], photo: byTerm.get(match[0].toLowerCase())! }));
  }, [references, text]);
  if (!matches.length) return <Text style={style}>{text}</Text>;

  return (
    <>
      <Text style={style}>
        {matches.map(({ start, term, photo }, index) => {
          const previous = matches[index - 1];
          const open = () => setActive({ term, photo });
          const webEvents = Platform.OS === 'web' ? {
            tabIndex: 0,
            onMouseMove: (event: { clientX: number; clientY: number }) => {
              if (active || !globalThis.matchMedia?.('(hover: hover)').matches) return;
              const last = hoverPoint.current;
              if (last?.x === event.clientX && last.y === event.clientY) return;
              hoverPoint.current = { x: event.clientX, y: event.clientY };
              open();
            },
            onKeyDown: (event: { key: string; preventDefault: () => void }) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              open();
            },
          } : {};
          return (
            <React.Fragment key={start}>
              {text.slice(previous ? previous.start + previous.term.length : 0, start)}
              <Text {...webEvents} accessibilityRole="button" accessibilityHint="Abre a fotografia de referência" onPress={open} style={styles.photoTerm}>{term}</Text>
            </React.Fragment>
          );
        })}
        {text.slice(matches[matches.length - 1].start + matches[matches.length - 1].term.length)}
      </Text>
      <ModalPanel visible={active !== null} title={active?.term ?? 'Fotografia'} placement="center" onRequestClose={() => setActive(null)}>
        {active ? (
          <>
            {failed === active.photo.sourceUrl ? (
              <Text style={[styles.noteText, scaled(14, 21)]}>Fotografia não disponível</Text>
            ) : (
              <View style={styles.referenceFrame}>
                <Image source={active.photo.source} accessibilityLabel={active.photo.caption} resizeMode="contain"
                  style={styles.referenceImage} onError={() => setFailed(active.photo.sourceUrl)} />
              </View>
            )}
            <Text style={[styles.definition, scaled(14, 21)]}>{active.photo.caption}</Text>
            <PhotoAttribution photo={active.photo} />
          </>
        ) : null}
      </ModalPanel>
    </>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    photoTerm: {
      color: c.linkText,
      textDecorationColor: c.linkText,
      textDecorationLine: 'underline',
      textDecorationStyle: 'solid',
      fontWeight: typography.weight.semibold,
    },
    referenceFrame: {
      width: '100%',
      height: 240,
      borderRadius: radii.md,
      overflow: 'hidden',
      backgroundColor: c.surfaceSubtle,
    },
    referenceImage: { width: '100%', height: '100%' },
    term: {
      color: c.accentText,
      textDecorationLine: 'underline',
      textDecorationColor: c.accentText,
      textDecorationStyle: 'dotted',
    },
    glossary: {
      gap: spacing.sm,
    },
    category: {
      color: c.accentText,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.widest,
      textTransform: 'uppercase',
    },
    termTitle: {
      color: c.ink,
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      letterSpacing: typography.tracking.snug,
    },
    definition: {
      color: c.ink,
    },
    note: {
      marginTop: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      backgroundColor: c.surfaceSubtle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
    },
    noteText: {
      color: c.textSecondary,
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
  });
