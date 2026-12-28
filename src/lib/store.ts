import { useSyncExternalStore } from 'react';

/** 화면들이 함께 보는 값 하나 */
export function createStore<T>(value: T) {
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

/** React Compiler 는 use 로 시작하는 함수만 훅으로 본다. store.use() 꼴로 두면 메모이즈돼 훅 순서가 깨진다 */
export function useStore<T>(store: ReturnType<typeof createStore<T>>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
