import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Button,
  ModalPanel,
  StatusTag,
  TextField,
  spacing,
  typography,
  useThemedStyles,
  type ThemePalette,
} from '../design-system';
import { useTextScale } from '../hooks/useTextScale';
import {
  AdminServiceError,
  createAdminMedia,
  uploadAdminMedia,
} from '../services/admin';

type Kind = 'image' | 'audio';

export function AdminMediaModal({
  visible,
  birdId,
  onClose,
  onSaved,
}: {
  visible: boolean;
  birdId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [kind, setKind] = useState<Kind>('image');
  const [mode, setMode] = useState<'url' | 'file'>('url');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [credit, setCredit] = useState('');
  const [license, setLicense] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [asset, setAsset] = useState<{ uri: string; fileName: string; mimeType: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const reset = () => {
    setKind('image');
    setMode('url');
    setUrl('');
    setTitle('');
    setCredit('');
    setLicense('');
    setSourceUrl('');
    setIsPrimary(false);
    setAsset(null);
    setError(null);
  };

  const close = () => {
    if (saving) return;
    reset();
    onClose();
  };

  const pickImage = async () => {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('É necessário autorizar o acesso à galeria para escolher uma fotografia.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });
    if (picked.canceled || !picked.assets?.length) return;
    const chosen = picked.assets[0];
    setAsset({
      uri: chosen.uri,
      fileName: chosen.fileName ?? `fotografia-${Date.now()}.jpg`,
      mimeType: chosen.mimeType ?? 'image/jpeg',
    });
  };

  const save = async () => {
    setError(null);
    if (!credit.trim() || !license.trim() || !sourceUrl.trim()) {
      setError('Indica o autor, a licença e a página original do recurso.');
      return;
    }
    if (!/^https?:\/\//i.test(sourceUrl.trim())) {
      setError('A página de origem deve começar por http:// ou https://.');
      return;
    }
    if (mode === 'url' || kind === 'audio') {
      if (!/^https?:\/\//i.test(url.trim())) {
        setError('Indica um endereço válido para o recurso.');
        return;
      }
    }
    if (mode === 'file' && kind === 'image' && !asset) {
      setError('Escolhe uma fotografia do dispositivo.');
      return;
    }

    setSaving(true);
    try {
      if (mode === 'file' && asset) {
        await uploadAdminMedia({
          birdId,
          kind,
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
          credit: credit.trim(),
          license: license.trim(),
          sourceUrl: sourceUrl.trim(),
          title: title.trim() || undefined,
          isPrimary,
        });
      } else {
        await createAdminMedia(birdId, {
          kind,
          url: url.trim(),
          title: title.trim() || undefined,
          credit: credit.trim(),
          license: license.trim(),
          source_url: sourceUrl.trim(),
          is_primary: isPrimary,
        });
      }
      reset();
      onSaved();
      onClose();
    } catch (cause) {
      setError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível guardar o recurso.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalPanel visible={visible} onRequestClose={close} title="Adicionar recurso">
      <View style={styles.row}>
        <Button
          label="Fotografia"
          variant={kind === 'image' ? 'primary' : 'secondary'}
          onPress={() => setKind('image')}
          style={styles.flex1}
        />
        <Button
          label="Áudio"
          variant={kind === 'audio' ? 'primary' : 'secondary'}
          onPress={() => {
            setKind('audio');
            setMode('url');
          }}
          style={styles.flex1}
        />
      </View>

      {kind === 'image' ? (
        <View style={styles.row}>
          <Button
            label="Por endereço"
            variant={mode === 'url' ? 'primary' : 'secondary'}
            onPress={() => setMode('url')}
            style={styles.flex1}
          />
          <Button
            label="Do dispositivo"
            variant={mode === 'file' ? 'primary' : 'secondary'}
            onPress={() => setMode('file')}
            style={styles.flex1}
          />
        </View>
      ) : null}

      {mode === 'file' && kind === 'image' ? (
        <View style={styles.pick}>
          <Button
            label={asset ? 'Trocar fotografia' : 'Escolher fotografia'}
            variant="secondary"
            onPress={pickImage}
          />
          {asset ? (
            <StatusTag label={asset.fileName} variant="info" />
          ) : (
            <Text style={[styles.helper, scaled(12, 17)]}>Nenhuma fotografia escolhida.</Text>
          )}
        </View>
      ) : (
        <TextField
          label={kind === 'image' ? 'Endereço da imagem' : 'Endereço do áudio'}
          placeholder="https://…"
          value={url}
          onChangeText={setUrl}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}

      <TextField
        label="Título (opcional)"
        placeholder="Ex.: Macho adulto em voo"
        value={title}
        onChangeText={setTitle}
      />
      <TextField
        label="Autor / crédito"
        placeholder="Ex.: Nome do fotógrafo ou instituição"
        value={credit}
        onChangeText={setCredit}
        helperText="Obrigatório para atribuição."
      />
      <TextField
        label="Licença"
        placeholder="Ex.: CC0 1.0 ou CC BY 4.0"
        value={license}
        onChangeText={setLicense}
        helperText="Confirma a licença individual na página de origem."
      />
      <TextField
        label="Página original"
        placeholder="https://…"
        value={sourceUrl}
        onChangeText={setSourceUrl}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        helperText="Onde a licença e o autor podem ser verificados."
      />
      <Button
        label={isPrimary ? 'Definir como principal: sim' : 'Definir como principal: não'}
        variant={isPrimary ? 'accent' : 'secondary'}
        onPress={() => setIsPrimary((current) => !current)}
      />

      {error ? <Text style={[styles.error, scaled(12, 17)]}>{error}</Text> : null}

      <Button
        label={saving ? 'A guardar…' : 'Guardar recurso'}
        onPress={save}
        disabled={saving}
      />
    </ModalPanel>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.sm },
    flex1: { flex: 1 },
    pick: { gap: spacing.sm },
    helper: {
      color: c.textSecondary,
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
    error: {
      color: c.danger,
      fontSize: typography.size.caption,
      lineHeight: typography.lineHeight.caption,
    },
  });
