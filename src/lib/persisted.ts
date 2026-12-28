import Storage from 'expo-sqlite/kv-store';
import { createStore } from './store';

/** 기기에 남는 값. parse 는 깨진 값에도 던지지 않아야 한다 */
export function persisted<T>(key: string, parse: (raw: string | null) => T) {
  const read = () => parse(Storage.getItemSync(key));
  let initial: T;
  try {
    initial = read();
  } catch {
    initial = parse(null);
  }
  const store = createStore(initial);
  return {
    store,
    /** 기기에 쓴 뒤에만 화면 상태를 바꾼다. 다시 읽고 쓰므로 처음 읽기에 실패했어도 기존 값을 덮지 않는다. 실패하면 던진다 */
    update(change: (current: T) => T) {
      const next = change(read());
      Storage.setItemSync(key, JSON.stringify(next));
      store.set(next);
    },
  };
}
