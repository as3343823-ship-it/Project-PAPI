import { useCallback, useEffect, useState } from 'react';
import { AdminServiceError, checkAdminAccess } from '../services/admin';

export type AdminAccessState = 'loading' | 'allowed' | 'denied' | 'error';

function describeError(cause: unknown): string {
  return cause instanceof AdminServiceError
    ? cause.message
    : 'Não foi possível confirmar as permissões administrativas.';
}

export function useAdminAccess() {
  const [state, setState] = useState<AdminAccessState>('loading');
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async () => {
    setState('loading');
    setError(null);
    try {
      const allowed = await checkAdminAccess();
      setState(allowed ? 'allowed' : 'denied');
    } catch (cause) {
      setError(describeError(cause));
      setState('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkAdminAccess()
      .then((allowed) => {
        if (active) setState(allowed ? 'allowed' : 'denied');
      })
      .catch((cause) => {
        if (active) {
          setError(describeError(cause));
          setState('error');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { state, error, retry: verify };
}
