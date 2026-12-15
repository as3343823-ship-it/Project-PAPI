import React, { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from 'react-native';
import { ModalPanel, colors, radii, spacing, typography } from '../design-system';
import { splitGlossaryTerms, type GlossaryEntry } from '../content/glossary';

type FieldGuideTextProps = {
  text: string;
  style?: StyleProp<TextStyle>;
  termStyle?: StyleProp<TextStyle>;
};

/**
 * Texto de ficha com termos do glossário tocáveis. O texto é sempre o da
 * fonte; o componente só acrescenta a interacção e o painel de definição.
 */
export function FieldGuideText({ text, style, termStyle }: FieldGuideTextProps) {
  const [active, setActive] = useState<{ entry: GlossaryEntry; source: string } | null>(null);
  const segments = useMemo(() => splitGlossaryTerms(text), [text]);
  const activeEntry = active?.source === text ? active.entry : null;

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
            <Text style={styles.category}>{activeEntry.category}</Text>
            <Text style={styles.termTitle}>{activeEntry.term}</Text>
            <Text style={styles.definition}>{activeEntry.definition}</Text>
            <View style={styles.note}>
              <Text style={styles.noteText}>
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

const styles = StyleSheet.create({
  term: {
    color: colors.forestRaised,
    textDecorationLine: 'underline',
    textDecorationColor: colors.brass,
    textDecorationStyle: 'dotted',
  },
  glossary: {
    gap: spacing.sm,
  },
  category: {
    color: colors.brass,
    fontFamily: typography.family.ui,
    fontSize: typography.size.overline,
    lineHeight: 14,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.widest,
    textTransform: 'uppercase',
  },
  termTitle: {
    color: colors.forest,
    fontFamily: typography.family.display,
    fontSize: typography.size.title,
    lineHeight: typography.lineHeight.title,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.snug,
  },
  definition: {
    color: colors.ink,
    fontSize: typography.size.body,
    lineHeight: typography.lineHeight.body,
  },
  note: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  noteText: {
    color: colors.textSecondary,
    fontSize: typography.size.caption,
    lineHeight: typography.lineHeight.caption,
  },
});
