import { useCallback, useEffect, useState } from 'react';

type Resource<T> = { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; message: string };

export function useResource<T>(load: (signal: AbortSignal) => Promise<T>, onError: (error: unknown) => void) {
  const [state, setState] = useState<Resource<T>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => {
    const request = new AbortController();
    void load(request.signal).then((data) => {
      if (!request.signal.aborted) setState({ status: 'success', data });
    }).catch((error: unknown) => {
      if (request.signal.aborted) return;
      onError(error);
      setState({ status: 'error', message: error instanceof Error ? error.message : 'Não foi possível carregar os dados.' });
    });
    return () => request.abort();
  }, [attempt, load, onError]);

  return { state, retry };
}
