/**
 * Ecrã Identificar — captura fotográfica e classificação assistida.
 *
 * Preserva a lógica real de captura (câmara/galeria) e classificação por IA
 * (FastAPI/PyTorch) e usa os tokens semânticos do tema activo. Sem resultados
 * simulados: a confiança apresentada é a devolvida pelo modelo.
 */
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import {
  uploadImageForClassification,
  normalizePredictions,
  type IdentificationResult,
} from '../services/aiIdentify';
import { findBirdByName, type Bird } from '../services/birdCatalog';
import { useTextScale } from '../hooks/useTextScale';
import { dimensions, radii, spacing, typography, type ThemePalette } from '../design-system/tokens';
import { useThemePalette, useThemedStyles } from '../design-system/useThemedStyles';
import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
  AtlasIconButton,
} from '../components/atlas';

function formatConfidence(confidence: number | null | undefined): string | null {
  if (typeof confidence !== 'number' || !Number.isFinite(confidence)) return null;
  const percent = confidence <= 1 ? confidence * 100 : confidence;
  return `${Math.round(Math.max(0, Math.min(100, percent)))}% de confiança do modelo`;
}

export function IdentifyScreen() {
  const cameraPermission = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<IdentificationResult[] | null>(null);
  const [resultsEmpty, setResultsEmpty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchShown, setMatchShown] = useState(false);
  const cancelledRef = useRef(false);
  const uploadControllerRef = useRef<AbortController | null>(null);
  const c = useThemePalette();
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const permission = cameraPermission?.[0] ?? null;
  const granted = permission?.granted ?? false;

  const requestCamera = async () => {
    setError(null);
    try {
      await cameraPermission?.[1]?.();
    } catch {
      setError('Não foi possível pedir permissão para a câmara.');
    }
  };

  const takePhoto = async () => {
    if (!cameraReady) {
      setError('A câmara ainda está a iniciar. Tenta novamente em instantes.');
      return;
    }
    setError(null);
    try {
      const captured = await cameraRef.current?.takePictureAsync();
      if (captured?.uri) {
        setPhotoUri(captured.uri);
        setMatchShown(false);
      }
    } catch {
      setError('A captura falhou. Tenta novamente.');
    }
  };

  const pickFromGallery = async () => {
    setError(null);
    const galleryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!galleryPermission.granted) {
      setError('Permissão para aceder à galeria não concedida.');
      return;
    }
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsEditing: false,
        base64: false,
        exif: false,
      });
      if (!picked.canceled && picked.assets[0]?.uri) {
        setPhotoUri(picked.assets[0].uri);
        setMatchShown(false);
      }
    } catch {
      setError('Não foi possível selecionar a imagem da galeria.');
    }
  };

  const sendForClassification = async () => {
    const source = photoUri;
    if (!source) return;
    setProcessing(true);
    setResults(null);
    setResultsEmpty(false);
    setError(null);
    cancelledRef.current = false;
    const controller = new AbortController();
    uploadControllerRef.current = controller;
    try {
      const result = await uploadImageForClassification(source, 'olondjila-foto.jpg', controller.signal);
      if (cancelledRef.current) {
        setError('Classificação cancelada.');
        return;
      }
      const normalized = normalizePredictions(result.predictions);
      const first = normalized[0] ?? null;
      let bird: Bird | null = null;
      const name = first?.scientificName || first?.commonName;
      if (name) bird = await findBirdByName(name);
      setResults(
        normalized.map((item) =>
          item === first && bird
            ? { ...item, bird, commonName: bird.name ?? item.commonName }
            : item,
        ),
      );
      if (normalized.length === 0) {
        setResultsEmpty(true);
        setMatchShown(false);
      } else {
        setMatchShown(true);
      }
    } catch (classificationError) {
      if (
        cancelledRef.current ||
        (classificationError instanceof Error && classificationError.name === 'AbortError')
      ) {
        setError('Classificação cancelada.');
      } else {
        setError(
          classificationError instanceof Error && classificationError.message
            ? classificationError.message
            : 'A classificação falhou. Tenta novamente.',
        );
      }
    } finally {
      setProcessing(false);
      uploadControllerRef.current = null;
    }
  };

  const clearPhoto = () => {
    setPhotoUri(null);
    setMatchShown(false);
    setResults(null);
    setResultsEmpty(false);
    setError(null);
  };

  const top = results?.[0] ?? null;
  const topBird = top?.bird ?? null;
  const confidenceLabel = formatConfidence(top?.confidence);

  return (
    <AtlasScreen>
      <AtlasHeader
        overline="Fotografia · Campo"
        title="Identificar"
        right={
          <AtlasIconButton
            icon="compass-outline"
            accessibilityLabel="Abrir catálogo de aves"
            onPress={() => router.push('/explorar')}
            tone="accent"
          />
        }
        subtitle="Fotografa a ave ou escolhe uma imagem da galeria. Confirma sempre o resultado na ficha."
      />

      <View style={styles.content}>
        <View style={[styles.notice, { backgroundColor: c.infoSurface, borderColor: c.infoText }]}>
          <Ionicons name="checkmark-circle-outline" size={20} color={c.infoText} />
          <Text style={[styles.noticeText, { color: c.ink }, scaled(14, 20)]}>
            <Text style={styles.noticeStrong}>Educação com rigor: </Text>
            a classificação é assistida. Confirma a espécie na ficha e consulta as fontes citadas.
          </Text>
        </View>

        <View style={[styles.captureCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          {!photoUri ? (
            <>
              {granted ? (
                <CameraView
                  ref={cameraRef}
                  style={[styles.cameraPreview, { backgroundColor: c.surfaceSubtle }]}
                  facing="back"
                  onCameraReady={() => setCameraReady(true)}
                />
              ) : (
                <View style={styles.captureEmpty}>
                  <View style={[styles.cameraIconWrap, { backgroundColor: c.primary }]}>
                    <Ionicons name="camera" size={28} color={c.onPrimary} />
                  </View>
                  <Text style={[styles.captureTitle, { color: c.ink }, scaled(18, 24)]}>
                    Câmara pronta a usar
                  </Text>
                  <Text style={[styles.captureBody, { color: c.textSecondary }, scaled(14, 20)]}>
                    Autoriza o acesso para fotografar a ave ou escolhe uma foto da galeria.
                  </Text>
                </View>
              )}
              <View style={styles.captureActions}>
                {granted ? (
                  <AtlasButton
                    label="Capturar"
                    variant="primary"
                    onPress={takePhoto}
                    disabled={!cameraReady}
                    leading={<Ionicons name="camera-outline" size={18} color={c.onPrimary} />}
                    style={styles.flexButton}
                  />
                ) : (
                  <AtlasButton
                    label={
                      permission?.status === 'denied' && !permission.canAskAgain
                        ? 'Abrir definições'
                        : 'Permitir câmara'
                    }
                    variant="primary"
                    onPress={requestCamera}
                    leading={<Ionicons name="camera-outline" size={18} color={c.onPrimary} />}
                    style={styles.flexButton}
                  />
                )}
                <AtlasButton
                  label="Galeria"
                  variant="secondary"
                  onPress={pickFromGallery}
                  leading={<Ionicons name="image-outline" size={18} color={c.ink} />}
                  style={styles.flexButton}
                />
              </View>
              {permission?.status === 'denied' && !permission.canAskAgain ? (
                <Text style={[styles.errorText, { color: c.danger }, scaled(13, 19)]}>
                  Acesso à câmara negado — podes rever as permissões nas definições do dispositivo.
                </Text>
              ) : null}
            </>
          ) : (
            <>
              <Image
                source={{ uri: photoUri }}
                style={[styles.capturePreview, { backgroundColor: c.surfaceSubtle }]}
                resizeMode="cover"
              />
              {processing ? (
                <View style={[styles.processingRow, { backgroundColor: c.surfaceSubtle }]}>
                  <ActivityIndicator color={c.accentText} />
                  <Text style={[styles.processingText, { color: c.textSecondary }, scaled(14, 20)]}>
                    A analisar a imagem…
                  </Text>
                </View>
              ) : null}
              <View style={styles.captureActions}>
                <AtlasButton
                  label="Limpar"
                  variant="secondary"
                  onPress={clearPhoto}
                  disabled={processing}
                  leading={<Ionicons name="close-outline" size={18} color={c.ink} />}
                  style={styles.flexButton}
                />
                <AtlasButton
                  label={processing ? 'A processar…' : 'Classificar'}
                  onPress={sendForClassification}
                  disabled={processing}
                  variant="primary"
                  leading={<Ionicons name="sparkles-outline" size={18} color={c.onPrimary} />}
                  style={styles.flexButton}
                />
              </View>
            </>
          )}
          {error ? (
            <Text style={[styles.errorText, { color: c.danger }, scaled(13, 19)]}>{error}</Text>
          ) : null}
        </View>

        {matchShown && top ? (
          <View style={styles.matchSection}>
            <View style={styles.matchHead}>
              <Text style={[styles.matchLabel, { color: c.accentText }, scaled(12, 16)]}>
                Correspondência sugerida
              </Text>
              {confidenceLabel ? (
                <Text style={[styles.matchConfidence, { color: c.textSecondary }, scaled(12, 16)]}>
                  {confidenceLabel}
                </Text>
              ) : null}
            </View>
            <AtlasSpeciesCard
              imageSource={topBird?.image}
              imageCredit={topBird?.imageCredit}
              badge={topBird?.endemic ? 'Endémica' : undefined}
              name={top.commonName || top.scientificName || 'Espécie identificada'}
              scientific={top.scientificName || 'Não disponível'}
              description={topBird?.habitat || 'Correspondência sugerida pelo classificador.'}
              status={topBird ? 'Confirmar ficha' : 'Sem ficha associada no catálogo'}
              onPress={() =>
                topBird ? router.push(`/ficha-ave/${topBird.id}`) : router.push('/explorar')
              }
            />
          </View>
        ) : null}

        {resultsEmpty ? (
          <View style={[styles.emptyResult, { backgroundColor: c.dangerSurface }]}>
            <Ionicons name="alert-circle-outline" size={20} color={c.danger} />
            <Text style={[styles.emptyResultText, { color: c.danger }, scaled(14, 20)]}>
              Espécie desconhecida — o classificador não identificou esta imagem.
            </Text>
          </View>
        ) : null}

        <View style={styles.traitsSection}>
          <Text style={[styles.traitsTitle, { color: c.ink }, scaled(20, 26)]}>
            Pistas para observar
          </Text>
          <Text style={[styles.traitsBody, { color: c.textSecondary }, scaled(14, 20)]}>
            Nota estas características quando vires uma ave em campo.
          </Text>
          <View style={styles.traitRow}>
            <View style={[styles.traitIconWrap, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="color-palette-outline" size={20} color={c.accentText} />
            </View>
            <View style={styles.traitCopy}>
              <Text style={[styles.traitTitle, { color: c.ink }, scaled(15, 20)]}>
                Cor predominante
              </Text>
              <Text style={[styles.traitCaption, { color: c.textSecondary }, scaled(13, 18)]}>
                Cinzento, verde, vermelho, castanho
              </Text>
            </View>
          </View>
          <View style={styles.traitRow}>
            <View style={[styles.traitIconWrap, { backgroundColor: c.surfaceSubtle }]}>
              <Ionicons name="location-outline" size={20} color={c.accentText} />
            </View>
            <View style={styles.traitCopy}>
              <Text style={[styles.traitTitle, { color: c.ink }, scaled(15, 20)]}>
                Local de observação
              </Text>
              <Text style={[styles.traitCaption, { color: c.textSecondary }, scaled(13, 18)]}>
                Floresta, savana, rio ou litoral
              </Text>
            </View>
          </View>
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
    notice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      borderWidth: 1,
      marginBottom: spacing.md,
    },
    noticeText: {
      flex: 1,
      fontFamily: typography.family.ui,
    },
    noticeStrong: { fontWeight: typography.weight.bold },
    captureCard: {
      borderRadius: radii.lg,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: 'hidden',
    },
    cameraPreview: {
      width: '100%',
      height: 240,
    },
    captureEmpty: {
      padding: spacing.lg,
      alignItems: 'center',
      gap: spacing.sm,
    },
    cameraIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
    },
    captureTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
      textAlign: 'center',
    },
    captureBody: {
      fontFamily: typography.family.ui,
      textAlign: 'center',
      maxWidth: 280,
    },
    captureActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
      padding: spacing.md,
    },
    flexButton: { flexGrow: 1, flexBasis: 130 },
    capturePreview: { width: '100%', height: 240 },
    processingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    processingText: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    errorText: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      fontFamily: typography.family.ui,
    },
    matchSection: { marginTop: spacing.base },
    matchHead: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.xs,
      marginBottom: spacing.sm,
    },
    matchLabel: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    matchConfidence: {
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    emptyResult: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radii.md,
      marginTop: spacing.base,
    },
    emptyResultText: {
      flex: 1,
      fontFamily: typography.family.ui,
      fontWeight: typography.weight.semibold,
    },
    traitsSection: { marginTop: spacing.base },
    traitsTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    traitsBody: {
      fontFamily: typography.family.ui,
      marginTop: 2,
      marginBottom: spacing.sm,
    },
    traitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: spacing.md,
      borderRadius: radii.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: c.border,
      backgroundColor: c.surface,
      marginBottom: spacing.sm,
      gap: spacing.md,
    },
    traitIconWrap: {
      width: 40,
      height: 40,
      borderRadius: radii.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    traitCopy: { flex: 1, minWidth: 0 },
    traitTitle: {
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    traitCaption: {
      fontFamily: typography.family.ui,
      marginTop: 2,
    },
  });
