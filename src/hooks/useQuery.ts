import { useEffect, useState } from 'react';
import { getJson, NotFoundError } from '@/lib/api';

type Result<T> = { status: 'ok'; data: T } | { status: 'error' } | { status: 'notFound' };

/** load 는 컴포넌트 밖에 둔 함수여야 한다. 렌더마다 새로 만들면 계속 다시 부른다 */
export function useQuery<T>(path: string, load: (path: string, signal: AbortSignal) => Promise<T> = getJson) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{ key: string; result: Result<T> } | null>(null);
  const key = `${attempt} ${path}`;

  useEffect(() => {
    const controller = new AbortController();
    const settle = (result: Result<T>) => {
      if (!controller.signal.aborted) setSettled({ key, result });
    };
    load(path, controller.signal).then(
      (data) => settle({ status: 'ok', data }),
      (error) => settle({ status: error instanceof NotFoundError ? 'notFound' : 'error' }),
    );
    return () => controller.abort();
  }, [key, path, load]);

  const result = settled?.key === key ? settled.result : ({ status: 'loading' } as const);
  return { ...result, retry: () => setAttempt((n) => n + 1) };
}
