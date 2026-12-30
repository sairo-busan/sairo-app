import { createStore } from './store.ts';

type Storage = { getItemSync(key: string): string | null; setItemSync(key: string, value: string): void };

/** 기기에 남는 값. store 가 null 이면 기기에서 읽지 못한 것이다. parse 는 값이 깨졌으면 던져야 한다 */
export function persisted<T>(storage: Storage, key: string, parse: (raw: string | null) => T) {
  const read = () => parse(storage.getItemSync(key));
  const store = createStore<T | null>(null);
  /** 다시 읽는다. 읽었으면 true */
  const load = () => {
    try {
      store.set(read());
      return true;
    } catch {
      return false;
    }
  };
  load();
  return {
    store,
    load,
    /** 기기에 쓴 뒤에만 화면 상태를 바꾼다. 다시 읽지 못하면 쓰지 않고 던지므로 기존 값을 덮지 않는다 */
    update(change: (current: T) => T) {
      const next = change(read());
      storage.setItemSync(key, JSON.stringify(next));
      store.set(next);
    },
  };
}
