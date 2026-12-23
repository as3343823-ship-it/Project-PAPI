/**
 * Tela Jogos (Quiz de campo) — reconstruída com base no design de referência.
 *
 * Preserva a lógica do quiz (perguntas, pontuação, progresso de aprendizagem)
 * e aplica o visual de referência.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAppAuth } from '../screens';
import { fetchProgress, saveProgress } from '../services/userData';
import { GAME_QUESTIONS, QUIZ_LESSON_ID } from './GameQuestions';

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

export function MiniGamesScreen() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const finished = questionIndex >= GAME_QUESTIONS.length;
  const question = GAME_QUESTIONS[questionIndex];
  const { status } = useAppAuth();
  const [progress, setProgress] = useState<{ lesson_id: string; progress_percent: number; completed: boolean }[]>([]);

  useEffect(() => {
    if (status !== 'signed_in') return;
    let cancelled = false;
    fetchProgress()
      .then((items) => {
        if (cancelled) return;
        const record = items.find((item) => item.lesson_id === QUIZ_LESSON_ID);
        if (record && typeof record.progress_percent === 'number') {
          setScore(Math.round((record.progress_percent / 100) * GAME_QUESTIONS.length));
        }
      })
      .catch(() => {
        // Falha de rede — o progresso local em memória continua disponível.
      });
    return () => { cancelled = true; };
  }, [status]);

  useEffect(() => {
    if (finished && status === 'signed_in') {
      void saveProgress(QUIZ_LESSON_ID, Math.round((score / GAME_QUESTIONS.length) * 100), true);
    }
  }, [finished, score, status]);

  const progressValue = finished ? 1 : (selected !== null ? questionIndex + 1 : questionIndex) / GAME_QUESTIONS.length;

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
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Mini Jogos"
        title="Quiz de campo"
        left={
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar a Aprender" style={styles.backWrap}>
            <Ionicons name="arrow-back" size={20} color={atlasColors.ceruleanSky} />
          </TouchableOpacity>
        }
        subtitle="Três perguntas para treinar o olhar antes de sair para o campo."
      />

      <View style={styles.scoreCard}>
        <View style={styles.scoreCopy}>
          <Text style={styles.scoreEyebrow}>Pontuação</Text>
          <Text style={styles.scoreValue}>{score}<Text style={styles.scoreTotal}> / {GAME_QUESTIONS.length}</Text></Text>
        </View>
        <View style={styles.scoreBadge}>
          <Ionicons name={finished ? 'trophy-outline' : 'leaf-outline'} size={20} color={atlasColors.ceruleanSky} />
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressValue * 100}%` }]} />
      </View>

      {finished ? (
        <View style={styles.completeCard}>
          <View style={styles.completeBadge}>
            <Ionicons name="trophy-outline" size={48} color={atlasColors.ceruleanSky} />
          </View>
          <Text style={styles.completeTitle}>Desafio concluído</Text>
          <Text style={styles.completeCopy}>
            Acertaste {score} de {GAME_QUESTIONS.length}. Continua pelas fichas para fixar habitats e estatutos.
          </Text>
          <AtlasButton
            label="Jogar novamente"
            onPress={restart}
            variant="primary"
            leading={<Ionicons name="refresh-outline" size={18} color={atlasColors.white} />}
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
          <Text style={styles.questionNumber}>
            Pergunta {questionIndex + 1} de {GAME_QUESTIONS.length}
          </Text>
          <Text style={styles.questionText}>{question.question}</Text>
          <View style={styles.options}>
            {question.options.map((option, index) => (
              <TouchableOpacity
                key={option}
                onPress={() => answerQuestion(index)}
                disabled={selected !== null}
                accessibilityRole="button"
                accessibilityLabel={option}
                accessibilityState={{ selected: isSelected(selected, index), disabled: selected !== null }}
                style={[styles.option, isSelected(selected, index) && styles.optionSelected, isWrong(selected, index, question.answer) && styles.optionWrong]}
              >
                <View style={styles.optionLetterWrap}>
                  <Text style={styles.optionLetter}>{String.fromCharCode(65 + index)}</Text>
                </View>
                <Text style={[styles.optionText, (isSelected(selected, index) || isCorrect(selected, index, question.answer)) && styles.optionTextStrong]}>
                  {option}
                </Text>
                {isSelected(selected, index) && index === question.answer ? (
                  <Ionicons name="checkmark-circle" size={20} color={atlasColors.ceruleanSky} />
                ) : null}
                {isSelected(selected, index) && index !== question.answer ? (
                  <Ionicons name="close-circle" size={20} color={atlasColors.lightError} />
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
          {selected !== null ? (
            <View style={styles.feedback}>
              <Text style={styles.feedbackTitle}>
                {selected === question.answer ? 'Muito bem!' : 'Boa tentativa!'}
              </Text>
              <Text style={styles.feedbackBody}>{question.fact}</Text>
              <AtlasButton
                label={questionIndex === GAME_QUESTIONS.length - 1 ? 'Ver resultado' : 'Próxima pergunta'}
                onPress={advance}
                variant="primary"
                trailing={<Ionicons name="arrow-forward" size={18} color={atlasColors.white} />}
                style={styles.fullButton}
              />
            </View>
          ) : null}
        </View>
      )}
    </AtlasScreen>
  );
}

function isSelected(selected: number | null, index: number): boolean {
  return selected === index;
}

function isCorrect(selected: number | null, index: number, answer: number): boolean {
  return selected !== null && index === answer;
}

function isWrong(selected: number | null, index: number, answer: number): boolean {
  return selected !== null && index !== answer;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  backWrap: { padding: 6 },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  scoreCopy: { flex: 1, minWidth: 0 },
  scoreEyebrow: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  scoreValue: {
    fontFamily: 'serif',
    fontSize: 24,
    fontWeight: '800',
    color: atlasColors.lightOnSurface,
  },
  scoreTotal: {
    fontSize: 14,
    color: atlasColors.lightOnSurfaceVariant,
    fontWeight: '600',
  },
  scoreBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 999,
    backgroundColor: atlasColors.lightSurfaceContainer,
    marginHorizontal: 20,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: atlasColors.ceruleanSky,
    borderRadius: 999,
  },
  completeCard: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  completeBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    marginBottom: 12,
  },
  completeTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
    marginBottom: 6,
  },
  completeCopy: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 16,
  },
  fullButton: { width: '100%', marginTop: 8 },
  questionCard: { marginHorizontal: 20 },
  questionNumber: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  questionText: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
    marginBottom: 12,
    lineHeight: 22,
  },
  options: { gap: 8 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
  },
  optionSelected: {
    borderColor: atlasColors.ceruleanSky,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  optionWrong: {
    borderColor: atlasColors.lightError,
    backgroundColor: atlasColors.dangerSurface,
  },
  optionLetterWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    marginRight: 8,
  },
  optionLetter: {
    fontSize: 12,
    fontWeight: '800',
    color: atlasColors.lightOnSurfaceVariant,
  },
  optionText: {
    fontSize: 12,
    fontWeight: '700',
    color: atlasColors.lightOnSurface,
  },
  optionTextStrong: {
    color: atlasColors.white,
  },
  feedback: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: atlasColors.ceruleanSky,
    marginBottom: 4,
  },
  feedbackBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    lineHeight: 16,
  },
});
