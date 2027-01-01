import { useCallback, useEffect, useRef, useState } from 'react';
import { Bird, DEFAULT_BIRDS, loadBirds } from '../services/birdCatalog';

const CATALOG_TIMEOUT_MS = 2500;

export type CatalogBirdsState = {
  birds: Bird[];
  loading: boolean;
  total: number | null;
  source: 'api' | 'local';
  apiStatus: 'fetching' | 'ok' | 'failed';
  offlineMessage: string | null;
  loadMore: () => void;
  loadingMore: boolean;
  refresh: () => void;
};

/**
 * Carrega o catálogo da API pública com fallback local de desenvolvimento.
 * Extraído de `screens.tsx` para eliminar ciclos de importação nos ecrãs.
 */
export function useCatalogBirds(): CatalogBirdsState {
  const [page, setPage] = useState(1);
  const [birds, setBirds] = useState<Bird[]>(DEFAULT_BIRDS);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState<number | null>(null);
  const [source, setSource] = useState<'api' | 'local'>('local');
  const [apiStatus, setApiStatus] = useState<'fetching' | 'ok' | 'failed'>('fetching');
  const [offlineMessage, setOfflineMessage] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const abortLoad = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
  }, []);

  const runLoad = useCallback(
    (targetPage: number, append: boolean): Promise<void> => {
      abortLoad();
      const controller = new AbortController();
      controllerRef.current = controller;
      const timeout = setTimeout(() => controller.abort(), CATALOG_TIMEOUT_MS);

      return loadBirds({ page: targetPage, pageSize: 20, signal: controller.signal })
        .then((result) => {
          if (controller.signal.aborted) return;
          clearTimeout(timeout);
          setBirds((current) => (append ? [...current, ...result.items] : result.items));
          setTotal(result.total);
          setSource('api');
          setApiStatus('ok');
          if (!append) setPage(2);
        })
        .catch((error) => {
          if (controller.signal.aborted || error.name === 'AbortError') {
            if (!append) {
              setApiStatus('failed');
              setOfflineMessage(
                'O catálogo online não respondeu a tempo. Está a ver o catálogo de demonstração local.',
              );
            }
            return;
          }
          if (!append) {
            setApiStatus('failed');
            setOfflineMessage('Não foi possível atualizar o catálogo online.');
          }
        })
        .finally(() => {
          if (controller.signal.aborted) return;
          if (!append) setLoading(false);
          controllerRef.current = null;
          clearTimeout(timeout);
        });
    },
    [abortLoad],
  );

  const load = useCallback(
    (targetPage: number, append: boolean): Promise<void> => {
      if (!append) {
        setApiStatus('fetching');
        setOfflineMessage(null);
      }
      return runLoad(targetPage, append);
    },
    [runLoad],
  );

  useEffect(() => {
    void runLoad(1, false);
    return () => {
      abortLoad();
    };
  }, [runLoad, abortLoad]);

  const loadMore = () => {
    if (loadingMore) return;
    setLoadingMore(true);
    load(page, true).finally(() => setLoadingMore(false));
    setPage((current) => current + 1);
  };

  const refresh = () => {
    if (apiStatus === 'fetching') return;
    void load(1, false);
  };

  return { birds, loading, total, source, apiStatus, offlineMessage, loadMore, loadingMore, refresh };
}
