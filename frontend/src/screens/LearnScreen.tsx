/**
 * Tela Aprender — reconstruída com base em `page-reference/aprender_olondjila_atlas.html`.
 *
 * Preserva a lógica de progresso de aprendizagem e quiz e aplica o visual de
 * referência (trilha em curso com barra de progresso, lições, desafio rápido).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../screens';
import {
  fetchProgress,
  saveProgress,
} from '../services/userData';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

const QUIZ_LESSON_ID = 'mini-quiz-campo';

const QUIZ_QUESTION = {
  question: 'Que traço distingue o Turaco-de-Angola em voo?',
  options: ['Asas carmesim', 'Cauda bifurcada'],
  answer: 0,
  fact: 'Correcto! As manchas carmesim das asas destacam-se em voo.',
  wrongFact: 'Quase! Observe as asas quando o Turaco abre voo entre copas.',
};

const LESSONS: {
  title: string;
  caption: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  href: string;
}[] = [
  {
    title: 'Ler uma ave de floresta',
    caption: 'Cor, silhueta e comportamento',
    icon: 'leaf-outline',
    iconColor: atlasColors.ceruleanSky,
    href: '/ficha-ave/turaco',
  },
  {
    title: 'Aves de rio e costa',
    caption: 'Como reconhecer aves pescadoras',
    icon: 'water-outline',
    iconColor: atlasColors.ceruleanSky,
    href: '/explorar',
  },
  {
    title: 'Conservação em Angola',
    caption: 'Estatutos, endemismo e ameaças',
    icon: 'shield-checkmark-outline',
    iconColor: atlasColors.lightError,
    href: '/explorar',
  },
  {
    title: 'Observar sem perturbar',
    caption: 'Distância, luz e respeito pelo habitat',
    icon: 'eye-outline',
    iconColor: atlasColors.ceruleanSky,
    href: '/explorar',
  },
];

export function LearnScreen() {
  const { status } = useAppAuth();
  const [progress, setProgress] = useState<{ lesson_id: string; progress_percent: number; completed: boolean }[]>([]);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ text: string; color: string } | null>(null);

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchProgress()
      .then((data) => { if (!cancelled) setProgress(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [status]);

  const turacoProgress = progress.find((item) => item.lesson_id === QUIZ_LESSON_ID);
  const completedLessons = progress.filter((record) => record.completed).length;

  const saveQuiz = useCallback(async (next: number) => {
    if (status !== 'signed_in') return;
    try {
      await saveProgress(QUIZ_LESSON_ID, next, next === 100);
    } catch {
      // Falha de rede — o progresso local continua disponível.
    }
  }, [status]);

  const handleQuizAnswer = (index: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(index);
    const isCorrect = index === QUIZ_QUESTION.answer;
    setQuizFeedback({
      text: isCorrect ? QUIZ_QUESTION.fact : QUIZ_QUESTION.wrongFact,
      color: isCorrect ? atlasColors.ceruleanSky : atlasColors.lightError,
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

  const isTuracoFinished = Boolean(turacoProgress?.completed);

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Trilhas de Campo · Angola"
        title="Aprender"
        right={
          <Ionicons name="stats-chart-outline" size={20} color={atlasColors.ceruleanSky} />
        }
        subtitle="Lições curtas para reconhecer aves, ler habitats e observar com responsabilidade."
      />

      {/* Trilha em curso */}
      <View style={styles.trackSection}>
        <View style={styles.trackHead}>
          <Text style={styles.trackEyebrow}>Trilha em Curso</Text>
          <Text style={styles.trackCounter}>33% · 1 de 3</Text>
        </View>
        <TouchableOpacity style={styles.trackCard} onPress={() => router.push('/ficha-ave/turaco')} accessibilityRole="button" accessibilityLabel="Abrir ficha do Turaco">
          <View style={styles.trackCopy}>
            <Text style={styles.trackTag}>Introdução</Text>
            <Text style={styles.trackTitle}>Aves de floresta húmida</Text>
            <Text style={styles.trackBody}>
              Três passos para reconhecer espécies das matas de galeria e Maiombe.
            </Text>
            <View style={styles.trackProgressWrap}>
              <View style={styles.trackProgressTrack}>
                <View style={[styles.trackProgressFill, { width: '33%' }]} />
              </View>
            </View>
            <AtlasButton
              label="Abrir Ficha Turaco"
              variant="primary"
              onPress={() => router.push('/ficha-ave/turaco')}
              style={styles.trackButton}
            />
          </View>
          <View style={styles.trackImageWrap}>
            <Ionicons name="school-outline" size={40} color={atlasColors.ceruleanSky} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Lições */}
      <View style={styles.lessonsSection}>
        <View style={styles.lessonsHead}>
          <Text style={styles.lessonsTitle}>Lições</Text>
          <Text style={styles.lessonsSubtitle}>Cada lição abre uma ficha real do catálogo.</Text>
        </View>
        <View style={styles.lessonsList}>
          {LESSONS.map((lesson) => (
            <LessonRow
              key={lesson.title}
              icon={lesson.icon}
              iconColor={lesson.iconColor}
              title={lesson.title}
              caption={lesson.caption}
              onPress={() => router.push(lesson.href)}
            />
          ))}
        </View>
      </View>

      {/* Desafio Rápido */}
      <View style={styles.quizSection}>
        <View style={styles.quizHead}>
          <Text style={styles.quizEyebrow}>Desafio Rápido</Text>
          <Text style={styles.quizStatus}>
            {isTuracoFinished ? 'Concluído' : `${completedLessons} pergunta`}
          </Text>
        </View>
        <Text style={styles.quizQuestion}>{QUIZ_QUESTION.question}</Text>
        <View style={styles.quizOptions}>
          {QUIZ_QUESTION.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.quizOption, quizSelected !== null && styles.quizOptionDisabled]}
              onPress={() => handleQuizAnswer(index)}
              accessibilityRole="button"
              accessibilityLabel={option}
              disabled={quizSelected !== null}
            >
              <Text style={[styles.quizOptionText, quizSelected === index ? styles.quizOptionTextStrong : {}]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {quizFeedback ? (
          <Text style={[styles.quizFeedback, { color: quizFeedback.color }]}>{quizFeedback.text}</Text>
        ) : null}
        <View style={styles.quizActions}>
          {quizSelected === null ? null : (
            <AtlasButton
              label={isTuracoFinished ? 'Concluído' : 'Reiniciar desafio'}
              variant="primary"
              onPress={restartQuiz}
              style={styles.fullButton}
            />
          )}
        </View>
      </View>
    </AtlasScreen>
  );
}

function LessonRow({
  icon,
  iconColor,
  title,
  caption,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  caption: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.lessonRow} onPress={onPress} accessibilityRole="button">
      <View style={[styles.lessonIcon, { backgroundColor: mixAlpha(iconColor, 0.1) }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.lessonCopy}>
        <Text style={styles.lessonTitle}>{title}</Text>
        <Text style={styles.lessonCaption}>{caption}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={atlasColors.ceruleanSky} />
    </TouchableOpacity>
  );
}

function mixAlpha(color: string, alpha: number): string {
  const c = color.startsWith('#') ? color.slice(1) : color;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  trackSection: { marginHorizontal: 20, marginBottom: 16 },
  trackHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  trackEyebrow: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.lightError,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  trackCounter: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: atlasColors.ceruleanSky,
    fontWeight: '500',
  },
  trackCard: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    overflow: 'hidden',
  },
  trackCopy: { flex: 1, padding: 16 },
  trackTag: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.lightError,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  trackTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
    marginTop: 2,
  },
  trackBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 4,
    lineHeight: 16,
  },
  trackProgressWrap: { marginTop: 10 },
  trackProgressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 999,
    backgroundColor: atlasColors.lightSurfaceContainer,
    overflow: 'hidden',
  },
  trackProgressFill: { height: 6, backgroundColor: atlasColors.ceruleanSky, borderRadius: 999 },
  trackButton: { marginTop: 10, width: '100%' },
  trackImageWrap: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.lightSurfaceContainer,
  },
  lessonsSection: { marginHorizontal: 20 },
  lessonsHead: {
    marginBottom: 10,
  },
  lessonsTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  lessonsSubtitle: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
  },
  lessonsList: { gap: 8 },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  lessonIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonCopy: { flex: 1, minWidth: 0 },
  lessonTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  lessonCaption: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  quizSection: { marginHorizontal: 20, marginBottom: 20 },
  quizHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  quizEyebrow: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  quizStatus: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    fontWeight: '500',
  },
  quizQuestion: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
    marginBottom: 10,
    lineHeight: 22,
  },
  quizOptions: { gap: 8 },
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  quizOptionDisabled: { opacity: 0.5 },
  quizOptionText: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.lightOnSurface,
  },
  quizOptionTextStrong: { color: atlasColors.white },
  quizFeedback: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  quizActions: { marginTop: 10 },
  fullButton: { width: '100%' },
});
