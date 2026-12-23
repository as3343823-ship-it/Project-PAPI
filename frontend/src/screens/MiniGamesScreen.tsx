/**
 * Ecrã Jogos (Quiz de campo).
 *
 * Preserva a lógica do quiz (perguntas, pontuação, progresso de aprendizagem)
 * e usa os tokens semânticos do tema activo.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { saveProgress } from '../services/userData';
import { GAME_QUESTIONS, QUIZ_LESSON_ID } from './GameQuestions';
import { useTextScale } from '../hooks/useTextScale';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasIconButton,
} from '../components/atlas';

export function MiniGamesScreen() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = questionIndex >= GAME_QUESTIONS.length;
  const question = GAME_QUESTIONS[questionIndex];
  const { status } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  useEffect(() => {
    if (finished && status === 'signed_in') {
      void saveProgress(QUIZ_LESSON_ID, Math.round((score / GAME_QUESTIONS.length) * 100), true);
    }
  }, [finished, score, status]);

  const progressValue = finished
    ? 1
    : (selected !== null ? questionIndex + 1 : questionIndex) / GAME_QUESTIONS.length;

  const answerQuestion = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    if (index === question.answer) setScore((current) => current + 1);
  };

  const advance = () => {
    setQuestionIndex((current) => current + 1);
    setSelected(null);
  };

  const restart = () => {
    if (status === 'signed_in') {
      void saveProgress(QUIZ_LESSON_ID, 0, false);
    }
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Mini Jogos"
        title="Quiz de campo"
        left={
          <AtlasIconButton
            icon="arrow-back"
            accessibilityLabel="Voltar a Aprender"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/aprender'))}
            tone="ghost"
          />
        }
        subtitle="Três perguntas para treinar o olhar antes de sair para o campo."
      />

      <View style={styles.content}>
        <View style={[styles.scoreCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.scoreCopy}>
            <Text style={[styles.scoreEyebrow, { color: c.accentText }, scaled(12, 16)]}>Pontuação</Text>
            <Text style={[styles.scoreValue, { color: c.ink }, scaled(24, 30)]}>
              {score}
              <Text style={[styles.scoreTotal, { color: c.textSecondary }, scaled(15, 20)]}>
                {' '}
                / {GAME_QUESTIONS.length}
              </Text>
            </Text>
          </View>
          <View style={[styles.scoreBadge, { backgroundColor: c.surfaceSubtle }]}>
            <Ionicons
              name={finished ? 'trophy-outline' : 'leaf-outline'}
              size={22}
              color={c.accentText}
            />
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: c.surfaceSubtle }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: c.accentText, width: `${Math.min(1, progressValue) * 100}%` },
            ]}
          />
        </View>

        {finished ? (
          <View style={styles.completeCard}>
            <View style={[styles.completeBadge, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="trophy-outline" size={44} color={c.accentText} />
            </View>
            <Text style={[styles.completeTitle, { color: c.ink }, scaled(20, 26)]}>
              Desafio concluído
            </Text>
            <Text style={[styles.completeCopy, { color: c.textSecondary }, scaled(14, 20)]}>
              Acertaste {score} de {GAME_QUESTIONS.length}. Continua pelas fichas para fixar habitats e estatutos.
            </Text>
            <AtlasButton
              label="Jogar novamente"
              onPress={restart}
              variant="primary"
              leading={<Ionicons name="refresh-outline" size={18} color={c.onPrimary} />}
              style={styles.fullButton}
            />
            <AtlasButton
              label="Abrir uma ficha"
              onPress={() => router.push('/ficha-ave/turaco')}
              variant="secondary"
              style={styles.fullButton}
            />
          </View>
        ) : (
          <View style={styles.questionCard}>
            <Text style={[styles.questionNumber, { color: c.accentText }, scaled(12, 16)]}>
              Pergunta {questionIndex + 1} de {GAME_QUESTIONS.length}
            </Text>
            <Text style={[styles.questionText, { color: c.ink }, scaled(17, 24)]}>
              {question.question}
            </Text>
            <View style={styles.options}>
              {question.options.map((option, index) => {
                const chosen = selected === index;
                const correct = selected !== null && index === question.answer;
                const wrongChoice = chosen && index !== question.answer;
                return (
                  <Pressable
                    key={option}
                    onPress={() => answerQuestion(index)}
                    disabled={selected !== null}
                    accessibilityRole="button"
                    accessibilityLabel={option}
                    accessibilityState={{ selected: chosen, disabled: selected !== null }}
                    style={[
                      styles.option,
                      {
                        borderColor: correct
                          ? c.successFg
                          : wrongChoice
                            ? c.danger
                            : c.borderStrong,
                        backgroundColor: correct
                          ? c.successBg
                          : wrongChoice
                            ? c.dangerSurface
                            : c.surface,
                      },
                      selected !== null && !chosen && !correct && styles.optionDim,
                    ]}
                  >
                    <View style={[styles.optionLetterWrap, { backgroundColor: c.surfaceSubtle }]}>
                      <Text style={[styles.optionLetter, { color: c.textSecondary }]}>
                        {String.fromCharCode(65 + index)}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: correct ? c.successFg : wrongChoice ? c.danger : c.ink,
                        },
                        scaled(15, 21),
                      ]}
                    >
                      {option}
                    </Text>
                    {correct ? (
                      <Ionicons name="checkmark-circle" size={20} color={c.successFg} />
                    ) : null}
                    {wrongChoice ? (
                      <Ionicons name="close-circle" size={20} color={c.danger} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
            {selected !== null ? (
              <View
                style={[
                  styles.feedback,
                  {
                    backgroundColor:
                      selected === question.answer ? c.successBg : c.dangerSurface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.feedbackTitle,
                    {
                      color: selected === question.answer ? c.successFg : c.danger,
                    },
                    scaled(15, 20),
                  ]}
                >
                  {selected === question.answer ? 'Muito bem!' : 'Boa tentativa!'}
                </Text>
                <Text style={[styles.feedbackBody, { color: c.ink }, scaled(14, 20)]}>
                  {question.fact}
                </Text>
                <AtlasButton
                  label={
                    questionIndex === GAME_QUESTIONS.length - 1
                      ? 'Ver resultado'
                      : 'Próxima pergunta'
                  }
                  onPress={advance}
                  variant="primary"
                  trailing={<Ionicons name="arrow-forward" size={18} color={c.onPrimary} />}
                  style={styles.fullButton}
                />
              </View>
            ) : null}
          </View>
        )}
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
    scoreCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: spacing.md,
    },
    scoreCopy: { flex: 1, minWidth: 0 },
    scoreEyebrow: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    scoreValue: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.heavy,
    },
    scoreTotal: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    scoreBadge: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressTrack: {
      width: '100%',
      height: 6,
      borderRadius: radii.pill,
      marginBottom: spacing.base,
      overflow: 'hidden',
    },
    progressFill: {
      height: 6,
      borderRadius: radii.pill,
    },
    completeCard: {
      alignItems: 'center',
      paddingHorizontal: spacing.sm,
    },
    completeBadge: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    completeTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginBottom: spacing.xs,
    },
    completeCopy: {
      fontFamily: typography.family.ui,
      textAlign: 'center',
      marginBottom: spacing.base,
    },
    fullButton: { width: '100%', marginTop: spacing.sm },
    questionCard: {},
    questionNumber: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      marginBottom: spacing.xs,
    },
    questionText: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginBottom: spacing.md,
    },
    options: { gap: spacing.sm },
    option: {
      minHeight: dimensions.minTouchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.sm,
      borderWidth: 1,
      gap: spacing.sm,
    },
    optionDim: { opacity: 0.6 },
    optionLetterWrap: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionLetter: {
      fontSize: 12,
      fontWeight: typography.weight.heavy,
    },
    optionText: {
      flex: 1,
      minWidth: 0,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
    },
    feedback: {
      marginTop: spacing.md,
      padding: spacing.md,
      borderRadius: radii.md,
    },
    feedbackTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginBottom: spacing.xs,
    },
    feedbackBody: {
      fontFamily: typography.family.ui,
    },
  });
