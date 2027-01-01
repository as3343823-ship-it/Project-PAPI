import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AdminGate } from './AdminGate';
import { AdminScaffold } from './AdminScaffold';
import { useAdminAccess } from './useAdminAccess';
import {
  AdminBird,
  AdminServiceError,
  deactivateAdminBird,
  fetchAdminBirds,
} from '../services/admin';
import {
  Button,
  InfoCard,
  ModalPanel,
  SearchField,
  StatePanel,
  StatusTag,
  dimensions,
  shadows,
  spacing,
  typography,
  useThemedStyles,
  type ThemePalette,
} from '../design-system';
import { useTextScale } from '../hooks/useTextScale';

const FILTERS = ['Ativas', 'Inativas', 'Todas'] as const;

export function AdminBirdList() {
  const { state, error, retry } = useAdminAccess();
  const [items, setItems] = useState<AdminBird[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Ativas');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [pending, setPending] = useState<AdminBird | null>(null);
  const [deactivating, setDeactivating] = useState(false);
  const { styles } = useThemedStyles(createStyles);
  const { scaled } = useTextScale();

  const active = filter === 'Ativas' ? true : filter === 'Inativas' ? false : undefined;

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const reload = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const result = await fetchAdminBirds({ page: 1, pageSize: 20, q: debounced, active });
      setItems(result.items);
      setTotal(result.total);
      setPage(1);
    } catch (cause) {
      setListError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível carregar o catálogo.',
      );
    } finally {
      setLoading(false);
    }
  }, [debounced, active]);

  useFocusEffect(
    useCallback(() => {
      if (state === 'allowed') void reload();
    }, [reload, state]),
  );

  const loadMore = async () => {
    if (loadingMore || loading) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const result = await fetchAdminBirds({ page: nextPage, pageSize: 20, q: debounced, active });
      setItems((current) => [...current, ...result.items]);
      setTotal(result.total);
      setPage(nextPage);
    } catch (cause) {
      setListError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível carregar mais espécies.',
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const confirmDeactivate = async () => {
    if (!pending || deactivating) return;
    setDeactivating(true);
    try {
      await deactivateAdminBird(pending.id);
      setPending(null);
      await reload();
    } catch (cause) {
      setListError(
        cause instanceof AdminServiceError ? cause.message : 'Não foi possível desativar a espécie.',
      );
    } finally {
      setDeactivating(false);
    }
  };

  const hasMore = total !== null && items.length < total;

  return (
    <AdminScaffold
      title="Catálogo"
      subtitle={`${total ?? '—'} espécies registadas`}
      backTo="/admin"
      action={
        <Button
          label="Nova"
          variant="accent"
          onPress={() => router.push('/admin/nova' as never)}
          accessibilityLabel="Criar nova espécie"
        />
      }
    >
      <AdminGate state={state} error={error} retry={retry}>
        <View style={styles.controls}>
          <SearchField
            value={query}
            onChangeText={setQuery}
            accessibilityLabel="Pesquisar espécies"
            placeholder="Nome comum ou científico"
          />
          <View style={styles.filters}>
            {FILTERS.map((item) => (
              <Button
                key={item}
                label={item}
                variant={filter === item ? 'primary' : 'secondary'}
                onPress={() => setFilter(item)}
                style={styles.flex1}
              />
            ))}
          </View>
        </View>

        {listError ? (
          <View style={styles.padded}>
            <StatePanel
              variant="error"
              title="Catálogo indisponível"
              body={listError}
              action={<Button label="Tentar novamente" variant="secondary" onPress={reload} />}
            />
          </View>
        ) : loading && items.length === 0 ? (
          <View style={styles.padded}>
            <StatePanel variant="loading" title="A carregar espécies…" />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.padded}>
            <StatePanel
              variant="empty"
              title="Sem espécies neste filtro"
              body="Cria uma nova ficha ou altera a pesquisa."
            />
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((bird) => (
              <InfoCard key={bird.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitleWrap}>
                    <Text style={[styles.cardTitle, scaled(18, 24)]}>{bird.name}</Text>
                    <Text style={[styles.cardScientific, scaled(12, 17)]}>
                      {bird.scientific_name}
                    </Text>
                  </View>
                  <StatusTag
                    label={bird.is_active ? 'Ativa' : 'Inativa'}
                    variant={bird.is_active ? 'success' : 'neutral'}
                  />
                </View>

                <View style={styles.tagRow}>
                  {bird.family_name ? (
                    <StatusTag label={bird.family_name} variant="info" />
                  ) : null}
                  <StatusTag
                    label={bird.verified_at ? 'Verificada' : 'Por verificar'}
                    variant={bird.verified_at ? 'success' : 'warning'}
                  />
                  {bird.media?.length ? (
                    <StatusTag label={`${bird.media.length} recursos`} variant="neutral" />
                  ) : null}
                </View>

                <View style={styles.cardActions}>
                  <Button
                    label="Editar"
                    variant="secondary"
                    onPress={() => router.push(`/admin/${bird.id}` as never)}
                    style={styles.flex1}
                  />
                  {bird.is_active ? (
                    <Button
                      label="Desativar"
                      variant="quiet"
                      onPress={() => setPending(bird)}
                      style={styles.flex1}
                    />
                  ) : null}
                </View>
              </InfoCard>
            ))}

            {hasMore ? (
              <Button
                label={loadingMore ? 'A carregar…' : 'Carregar mais'}
                variant="secondary"
                onPress={loadMore}
                disabled={loadingMore}
              />
            ) : null}
          </View>
        )}
      </AdminGate>

      <ModalPanel
        visible={pending !== null}
        onRequestClose={() => setPending(null)}
        title="Desativar espécie"
        placement="center"
      >
        <Text style={[styles.modalBody, scaled(14, 20)]}>
          A espécie «{pending?.name}» deixará de aparecer no catálogo público. As observações e
          recursos associados são preservados.
        </Text>
        <View style={styles.modalActions}>
          <Button
            label="Cancelar"
            variant="secondary"
            onPress={() => setPending(null)}
            style={styles.flex1}
          />
          <Button
            label={deactivating ? 'A desativar…' : 'Desativar'}
            variant="danger"
            onPress={confirmDeactivate}
            disabled={deactivating}
            style={styles.flex1}
          />
        </View>
      </ModalPanel>
    </AdminScaffold>
  );
}

const createStyles = (c: ThemePalette) =>
  StyleSheet.create({
    controls: {
      gap: spacing.md,
      paddingHorizontal: dimensions.screenGutter,
      paddingBottom: spacing.base,
    },
    filters: { flexDirection: 'row', gap: spacing.sm },
    padded: { paddingHorizontal: dimensions.screenGutter },
    list: { gap: spacing.md, paddingHorizontal: dimensions.screenGutter },
    card: { gap: spacing.sm, ...shadows.sm },
    cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
    cardTitleWrap: { flex: 1, gap: 2 },
    cardTitle: {
      color: c.ink,
      fontFamily: typography.family.display,
      fontWeight: typography.weight.bold,
    },
    cardScientific: {
      color: c.textSecondary,
      fontStyle: 'italic',
    },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    cardActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
    flex1: { flex: 1 },
    modalBody: {
      color: c.textSecondary,
    },
    modalActions: { flexDirection: 'row', gap: spacing.sm },
  });
