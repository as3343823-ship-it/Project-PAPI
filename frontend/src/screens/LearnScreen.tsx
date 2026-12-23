/**
 * Ecrã Aprender — trilhas de campo, lições e desafio rápido.
 *
 * Preserva a lógica de progresso de aprendizagem e quiz e usa os tokens
 * semânticos do tema activo. O progresso mostrado vem dos registos reais do
 * utilizador; não há percentagens fixas inventadas.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../providers/AppAuthProvider';
import { fetchProgress, saveProgress } from '../services/userData';
import { useTextScale } from '../hooks/useTextScale';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasListRow,
  AtlasIconButton,
} from '../components/atlas';
import { QUIZ_LESSON_ID } from './GameQuestions';

const QUIZ_QUESTION = {
  question: 'Que traço distingue o Turaco-de-Angola em voo?',
  options: ['Asas carmesim', 'Cauda bifurcada'],
  answer: 0,
  fact: 'Correcto! As manchas carmesim das asas destacam-se em voo.',
  wrongFact: 'Quase! Observa as asas quando o Turaco abre voo entre copas.',
};

const LESSONS: {
  title: string;
  caption: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: 'accent' | 'danger';
  href: string;
}[] = [
  {
    title: 'Ler uma ave de floresta',
    caption: 'Cor, silhueta e comportamento',
    icon: 'leaf-outline',
    tone: 'accent',
    href: '/ficha-ave/turaco',
  },
  {
    title: 'Aves de rio e costa',
    caption: 'Como reconhecer aves pescadoras',
    icon: 'water-outline',
    tone: 'accent',
    href: '/explorar',
  },
  {
    title: 'Conservação em Angola',
    caption: 'Estatutos, endemismo e ameaças',
    icon: 'shield-checkmark-outline',
    tone: 'danger',
    href: '/explorar',
  },
  {
    title: 'Observar sem perturbar',
    caption: 'Distância, luz e respeito pelo habitat',
    icon: 'eye-outline',
    tone: 'accent',
    href: '/explorar',
  },
];

export function LearnScreen() {
  const { status } = useAppAuth();
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();
  const [progress, setProgress] = useState<
    { lesson_id: string; progress_percent: number; completed: boolean }[]
  >([]);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ text: string; correct: boolean } | null>(null);

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchProgress()
      .then((data) => {
        if (!cancelled) setProgress(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [status]);

  const turacoProgress = progress.find((item) => item.lesson_id === QUIZ_LESSON_ID);
  const completedLessons = progress.filter((record) => record.completed).length;
  const trackPercent = Math.max(0, Math.min(100, Math.round(turacoProgress?.progress_percent ?? 0)));
  const isTuracoFinished = Boolean(turacoProgress?.completed);

  const saveQuiz = useCallback(
    async (next: number) => {
      if (status !== 'signed_in') return;
      try {
        await saveProgress(QUIZ_LESSON_ID, next, next === 100);
      } catch {
        // Falha de rede — o progresso local continua disponível.
      }
    },
    [status],
  );

  const handleQuizAnswer = (index: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(index);
    const isCorrect = index === QUIZ_QUESTION.answer;
    setQuizFeedback({
      text: isCorrect ? QUIZ_QUESTION.fact : QUIZ_QUESTION.wrongFact,
      correct: isCorrect,
    });
    if (isCorrect) {
      void saveQuiz(100);
    }
  };

  const restartQuiz = () => {
    setQuizSelected(null);
    setQuizFeedback(null);
    if (status === 'signed_in') {
      void saveProgress(QUIZ_LESSON_ID, 0, false);
    }
  };

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Trilhas de Campo · Angola"
        title="Aprender"
        right={
          <AtlasIconButton
            icon="game-controller-outline"
            accessibilityLabel="Abrir quiz de campo"
            onPress={() => router.push('/jogos')}
            tone="accent"
          />
        }
        subtitle="Lições curtas para reconhecer aves, ler habitats e observar com responsabilidade."
      />

      <View style={styles.content}>
        <View style={styles.trackSection}>
          <View style={styles.trackHead}>
            <Text style={[styles.trackEyebrow, { color: c.accentText }, scaled(12, 16)]}>
              Trilha em Curso
            </Text>
            <Text style={[styles.trackCounter, { color: c.textSecondary }, scaled(13, 18)]}>
              {trackPercent}%{isTuracoFinished ? ' · concluída' : ''}
            </Text>
          </View>
          <View style={[styles.trackCard, { backgroundColor: c.surface, borderColor: c.border }]}>
            <View style={styles.trackCopy}>
              <Text style={[styles.trackTag, { color: c.accentText }, scaled(12, 16)]}>
                Introdução
              </Text>
              <Text style={[styles.trackTitle, { color: c.ink }, scaled(18, 24)]}>
                Aves de floresta húmida
              </Text>
              <Text style={[styles.trackBody, { color: c.textSecondary }, scaled(14, 20)]}>
                Três passos para reconhecer espécies das matas de galeria e Maiombe.
              </Text>
              <View style={[styles.trackProgressTrack, { backgroundColor: c.surfaceSubtle }]}>
                <View
                  style={[
                    styles.trackProgressFill,
                    { backgroundColor: c.accentText, width: `${trackPercent}%` },
                  ]}
                />
              </View>
              <AtlasButton
                label="Abrir Ficha Turaco"
                variant="primary"
                onPress={() => router.push('/ficha-ave/turaco')}
                style={styles.trackButton}
              />
            </View>
            <View style={[styles.trackImageWrap, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="school-outline" size={40} color={c.accentText} />
            </View>
          </View>
        </View>

        <View style={styles.lessonsSection}>
          <Text style={[styles.lessonsTitle, { color: c.ink }, scaled(20, 26)]}>Lições</Text>
          <Text style={[styles.lessonsSubtitle, { color: c.textSecondary }, scaled(14, 20)]}>
            Cada lição abre uma ficha real do catálogo.
          </Text>
          <View style={[styles.lessonsList, { borderColor: c.border, backgroundColor: c.surface }]}>
            {LESSONS.map((lesson) => (
              <AtlasListRow
                key={lesson.title}
                icon={lesson.icon}
                iconColor={lesson.tone === 'danger' ? c.danger : c.accentText}
                title={lesson.title}
                caption={lesson.caption}
                onPress={() => router.push(lesson.href)}
              />
            ))}
          </View>
        </View>

        <View style={[styles.quizSection, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={styles.quizHead}>
            <Text style={[styles.quizEyebrow, { color: c.accentText }, scaled(12, 16)]}>
              Desafio Rápido
            </Text>
            <Text style={[styles.quizStatus, { color: c.textSecondary }, scaled(13, 18)]}>
              {isTuracoFinished ? 'Concluído' : `${completedLessons} concluída${completedLessons === 1 ? '' : 's'}`}
            </Text>
          </View>
          <Text style={[styles.quizQuestion, { color: c.ink }, scaled(16, 23)]}>
            {QUIZ_QUESTION.question}
          </Text>
          <View style={styles.quizOptions}>
            {QUIZ_QUESTION.options.map((option, index) => {
              const isSelected = quizSelected === index;
              const isCorrect = index === QUIZ_QUESTION.answer;
              const showCorrect = quizSelected !== null && isCorrect;
              return (
                <Pressable
                  key={option}
                  style={[
                    styles.quizOption,
                    {
                      borderColor: showCorrect
                        ? c.successFg
                        : isSelected
                          ? c.danger
                          : c.borderStrong,
                      backgroundColor: showCorrect
                        ? c.successBg
                        : isSelected
                          ? c.dangerSurface
                          : c.surfaceSubtle,
                    },
                    quizSelected !== null && !isSelected && !showCorrect && styles.quizOptionDisabled,
                  ]}
                  onPress={() => handleQuizAnswer(index)}
                  accessibilityRole="button"
                  accessibilityLabel={option}
                  accessibilityState={{ selected: isSelected, disabled: quizSelected !== null }}
                  disabled={quizSelected !== null}
                >
                  <Text
                    style={[
                      styles.quizOptionText,
                      {
                        color: showCorrect ? c.successFg : isSelected ? c.danger : c.ink,
                      },
                      scaled(15, 21),
                    ]}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {quizFeedback ? (
            <Text
              style={[
                styles.quizFeedback,
                { color: quizFeedback.correct ? c.successFg : c.danger },
                scaled(14, 20),
              ]}
            >
              {quizFeedback.text}
            </Text>
          ) : null}
          {quizSelected !== null ? (
            <AtlasButton
              label={isTuracoFinished ? 'Concluído' : 'Reiniciar desafio'}
              variant="primary"
              onPress={restartQuiz}
              style={styles.fullButton}
            />
          ) : null}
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
    trackSection: { marginBottom: spacing.base },
    trackHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    trackEyebrow: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    trackCounter: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    trackCard: {
      flexDirection: 'row',
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: 'hidden',
    },
    trackCopy: { flex: 1, minWidth: 0, padding: spacing.base },
    trackTag: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    trackTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginTop: 2,
    },
    trackBody: {
      fontFamily: typography.family.ui,
      marginTop: spacing.xs,
    },
    trackProgressTrack: {
      width: '100%',
      height: 6,
      borderRadius: radii.pill,
      overflow: 'hidden',
      marginTop: spacing.md,
    },
    trackProgressFill: { height: 6, borderRadius: radii.pill },
    trackButton: { marginTop: spacing.md, width: '100%' },
    trackImageWrap: {
      width: 84,
      alignItems: 'center',
      justifyContent: 'center',
    },
    lessonsSection: { marginBottom: spacing.base },
    lessonsTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    lessonsSubtitle: {
      fontFamily: typography.family.ui,
      marginTop: 2,
      marginBottom: spacing.sm,
    },
    lessonsList: {
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: 'hidden',
    },
    quizSection: {
      padding: spacing.base,
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
    },
    quizHead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    quizEyebrow: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    quizStatus: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.medium,
    },
    quizQuestion: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      marginBottom: spacing.md,
    },
    quizOptions: { gap: spacing.sm },
    quizOption: {
      minHeight: dimensions.minTouchTarget,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.sm,
      borderWidth: 1,
    },
    quizOptionDisabled: { opacity: 0.55 },
    quizOptionText: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
    },
    quizFeedback: {
      marginTop: spacing.sm,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    fullButton: { width: '100%', marginTop: spacing.md },
  });
