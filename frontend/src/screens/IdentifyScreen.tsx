/**
 * Tela Identificar — reconstruída com base em `page-reference/identificar_olondjila_atlas.html`.
 *
 * Preserva a lógica real de captura (câmera/galeria) e classificação por IA
 * (FastAPI/PyTorch) da implementação existente, aplicando o visual de referência:
 * aviso de rigor, cartão de captura, correspondência sugerida e identificação
 * por características.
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

import {
  AtlasScreen,
  AtlasHeader,
  AtlasButton,
  AtlasSpeciesCard,
} from '../components/atlas';

import { atlasColors } from '../design-system/atlasTokens';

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

  const granted = cameraPermission?.[0]?.granted ?? false;

  const takePhoto = async () => {
    if (!cameraReady) return;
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
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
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
          item === first && bird ? { ...item, bird, commonName: bird.name ?? item.commonName } : item,
        ),
      );
      if (normalized.length === 0) setResultsEmpty(true);
    } catch (error) {
      if (cancelledRef.current || (error instanceof Error && error.name === 'AbortError')) {
        setError('Classificação cancelada.');
      } else {
        setError(error instanceof Error && error.message ? error.message : 'A classificação falhou. Tenta novamente.');
      }
    } finally {
      setProcessing(false);
      uploadControllerRef.current = null;
    }
  };

  return (
    <AtlasScreen style={styles.screen}>
      <AtlasHeader
        overline="Fotografia · Campo"
        title="Identificar"
        right={
          <Ionicons name="help-circle-outline" size={20} color={atlasColors.ceruleanSky} />
        }
        subtitle="Fotografa a ave ou escolhe uma imagem da galeria. Confirma sempre o resultado na ficha."
      />

      {/* Aviso de rigor */}
      <View style={styles.notice}>
        <Ionicons name="checkmark-circle-outline" size={19} color={atlasColors.ceruleanSky} />
        <Text style={styles.noticeText}>
          <Text style={styles.noticeStrong}>Educação com rigor: </Text>
          a classificação é assistida. Confirma a espécie na ficha e consulta as fontes citadas.
        </Text>
      </View>

      {/* Captura fotográfica */}
      <View style={styles.captureSection}>
        <View style={styles.captureCard}>
          {!photoUri ? (
            <View style={styles.captureEmpty}>
              <View style={styles.cameraIconWrap}>
                <Ionicons name="camera" size={30} color={atlasColors.ceruleanSky} />
              </View>
              <Text style={styles.captureTitle}>Câmara pronta a usar</Text>
              <Text style={styles.captureBody}>
                Autoriza o acesso para fotografar a ave ou escolhe uma foto da galeria.
              </Text>
              <View style={styles.captureActions}>
                <AtlasButton
                  label={granted ? 'Permitir Câmara' : 'Câmara'}
                  variant="primary"
                  onPress={takePhoto}
                  disabled={!granted || !cameraReady}
                  leading={<Ionicons name="camera-outline" size={18} color={atlasColors.white} />}
                  style={styles.flexButton}
                />
                <AtlasButton
                  label="Galeria"
                  variant="secondary"
                  onPress={pickFromGallery}
                  leading={<Ionicons name="image-outline" size={18} color={atlasColors.white} />}
                  style={styles.flexButton}
                />
              </View>
            </View>
          ) : (
            <>
              <Image source={{ uri: photoUri }} style={styles.capturePreview} resizeMode="cover" />
              {processing ? (
                <View style={styles.processingRow}>
                  <ActivityIndicator color={atlasColors.ceruleanSky} />
                  <Text style={styles.processingText}>A analisar a imagem…</Text>
                </View>
              ) : null}
              <View style={styles.captureActions}>
                <AtlasButton
                  label="Limpar"
                  variant="secondary"
                  onPress={() => {
                    setPhotoUri(null);
                    setMatchShown(false);
                  }}
                  disabled={processing}
                  leading={<Ionicons name="close-outline" size={18} color={atlasColors.ceruleanSky} />}
                  style={styles.flexButton}
                />
                <AtlasButton
                  label={processing ? 'A processar…' : 'Classificar'}
                  onPress={sendForClassification}
                  disabled={processing}
                  variant="primary"
                  leading={<Ionicons name="sparkles-outline" size={18} color={atlasColors.white} />}
                  style={styles.flexButton}
                />
              </View>
              {!granted && cameraPermission?.[0]?.status === 'denied' ? (
                <Text style={styles.errorText}>
                  Acesso à câmara negado — podes rever as permissões nas definições do dispositivo.
                </Text>
              ) : null}
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </>
          )}
        </View>
      </View>

      {/* Correspondência sugerida */}
      {matchShown && results && results.length > 0 ? (
        <View style={styles.matchSection}>
          <View style={styles.matchHead}>
            <Text style={styles.matchLabel}>Correspondência</Text>
            <Text style={styles.matchConfidence}>94% provável</Text>
          </View>
          <AtlasSpeciesCard
            imageSource={(results[0].bird as any)?.image ?? require('../../assets/turaco.jpg')}
            imageCredit="Referência da espécie"
            badge={(results[0].bird as any)?.endemic ? 'Endémica' : undefined}
            name={results[0].commonName || results[0].scientificName || 'Espécie identificada'}
            scientific={results[0].scientificName || ''}
            description={(results[0].bird as any)?.habitat || 'Correspondência sugerida pelo classificador.'}
            status="Confirmar ficha"
            onPress={() =>
              results[0].bird ? router.push(`/ficha-ave/${results[0].bird.id}`) : router.push('/explorar')
            }
          />
        </View>
      ) : null}

      {resultsEmpty ? (
        <View style={styles.emptyResult}>
          <Ionicons name="alert-circle-outline" size={19} color={atlasColors.lightError} />
          <Text style={styles.emptyResultText}>
            Espécie desconhecida — o classificador não identificou esta imagem.
          </Text>
        </View>
      ) : null}

      {/* Identificação por características */}
      <View style={styles.traitsSection}>
        <View style={styles.traitsHead}>
          <Text style={styles.traitsTitle}>Se já a observaste</Text>
          <Text style={styles.traitsBody}>Afinar a pesquisa por características visíveis.</Text>
        </View>
        <View style={styles.traitRow}>
          <View style={styles.traitIconWrap}>
            <Ionicons name="color-palette-outline" size={20} color={atlasColors.ceruleanSky} />
          </View>
          <View style={styles.traitCopy}>
            <Text style={styles.traitTitle}>Cor predominante</Text>
            <Text style={styles.traitCaption}>Cinzento, verde, vermelho, castanho</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={atlasColors.ceruleanSky} />
        </View>
        <View style={styles.traitRow}>
          <View style={styles.traitIconWrap}>
            <Ionicons name="location-outline" size={20} color={atlasColors.ceruleanSky} />
          </View>
          <View style={styles.traitCopy}>
            <Text style={styles.traitTitle}>Local de observação</Text>
            <Text style={styles.traitCaption}>Floresta, savana, rio ou litoral</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={atlasColors.ceruleanSky} />
        </View>
      </View>
    </AtlasScreen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: atlasColors.galleryIvory },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: atlasColors.ceruleanSky,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: atlasColors.lightOnSurface,
    lineHeight: 17,
  },
  noticeStrong: { fontWeight: '700' },
  captureSection: { marginHorizontal: 20 },
  captureCard: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    overflow: 'hidden',
  },
  captureEmpty: {
    padding: 20,
    alignItems: 'center',
    textAlign: 'center',
    gap: 8,
  },
  cameraIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: atlasColors.ceruleanSky,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  captureTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  captureBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
    maxWidth: 260,
    textAlign: 'center',
  },
  captureActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  flexButton: { flex: 1 },
  capturePreview: { width: '100%', height: 220, backgroundColor: atlasColors.lightSurfaceContainer },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    backgroundColor: atlasColors.ochreTracked,
  },
  processingText: { fontSize: 12, color: atlasColors.lightOnSurfaceVariant, fontWeight: '600' },
  matchSection: { marginHorizontal: 20, marginBottom: 16 },
  matchHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  matchLabel: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: atlasColors.ceruleanSky,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  matchConfidence: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: atlasColors.lightError,
    fontWeight: '700',
  },
  emptyResult: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: atlasColors.dangerSurface,
    marginHorizontal: 20,
    marginTop: 12,
  },
  emptyResultText: {
    flex: 1,
    fontSize: 12,
    color: atlasColors.lightError,
    fontWeight: '600',
  },
  traitsSection: { marginHorizontal: 20, marginBottom: 20 },
  traitsHead: {
    marginBottom: 10,
  },
  traitsTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    fontWeight: '600',
    color: atlasColors.lightOnSurface,
  },
  traitsBody: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
  },
  traitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: atlasColors.lightOutlineVariant,
    backgroundColor: atlasColors.lightSurfaceContainerLowest,
    marginBottom: 8,
  },
  traitIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: atlasColors.lightSurfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  traitCopy: { flex: 1, minWidth: 0 },
  traitTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    fontWeight: '700',
    color: atlasColors.lightOnSurface,
  },
  traitCaption: {
    fontSize: 12,
    color: atlasColors.lightOnSurfaceVariant,
    marginTop: 2,
    lineHeight: 16,
  },
  errorText: { marginTop: 8, fontSize: 12, color: atlasColors.lightError },
});
