import React, { useMemo, useState } from 'react';
import {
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

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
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
