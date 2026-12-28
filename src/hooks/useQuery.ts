import { useEffect, useState } from 'react';
import { getJson, NotFoundError } from '@/lib/api';

type Result<T> = { status: 'ok'; data: T } | { status: 'error' } | { status: 'notFound' };

export function useQuery<T>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{ key: string; result: Result<T> } | null>(null);
  const key = `${attempt} ${path}`;

  useEffect(() => {
    const controller = new AbortController();
    const settle = (result: Result<T>) => {
      if (!controller.signal.aborted) setSettled({ key, result });
    };
    getJson<T>(path, controller.signal).then(
      (data) => settle({ status: 'ok', data }),
      (error) => settle({ status: error instanceof NotFoundError ? 'notFound' : 'error' }),
    );
    return () => controller.abort();
  }, [key, path]);

  const result = settled?.key === key ? settled.result : ({ status: 'loading' } as const);
  return { ...result, retry: () => setAttempt((n) => n + 1) };
}
