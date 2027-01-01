import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCourses } from './courses.ts';
import { persisted } from './persisted.ts';
import { parseSaved, withSaved } from './saved.ts';

function device(value: string | null) {
  const state = { value, broken: false };
  const storage = {
    getItemSync() {
      if (state.broken) throw new Error('read');
      return state.value;
    },
    setItemSync(_key: string, next: string) {
      state.value = next;
    },
  };
  return { state, storage };
}

const kept = JSON.stringify([{ id: 'a', savedAt: '2026-12-01T00:00:00.000Z' }]);

test('저장한 적이 없으면 빈 목록이고, 읽지 못하면 null 이다', () => {
  assert.deepEqual(persisted(device(null).storage, 'k', parseSaved).store.get(), []);
  const { state, storage } = device(kept);
  state.broken = true;
  assert.equal(persisted(storage, 'k', parseSaved).store.get(), null);
});

test('읽지 못한 동안에는 저장해도 기존 기록을 덮지 않고, 다시 읽으면 돌아온다', () => {
  const { state, storage } = device(kept);
  state.broken = true;
  const saved = persisted(storage, 'k', parseSaved);
  assert.throws(() => saved.update((places) => withSaved(places, 'b', true)));
  assert.equal(saved.load(), false);
  assert.equal(state.value, kept);
  state.broken = false;
  assert.equal(saved.load(), true);
  assert.deepEqual(saved.store.get()?.map((p) => p.id), ['a']);
});

test('처음에 읽지 못했어도 저장할 때 읽히면 기존 기록에 더한다', () => {
  const { state, storage } = device(kept);
  state.broken = true;
  const saved = persisted(storage, 'k', parseSaved);
  state.broken = false;
  saved.update((places) => withSaved(places, 'b', true));
  assert.deepEqual(saved.store.get()?.map((p) => p.id), ['b', 'a']);
});

test('값이 깨졌으면 읽지 못한 것으로 보고 덮어쓰지 않는다', () => {
  for (const parse of [parseSaved, parseCourses]) {
    for (const raw of ['{oops', '{}', 'null', '']) {
      const { state, storage } = device(raw);
      const value = persisted<unknown[]>(storage, 'k', parse);
      assert.equal(value.store.get(), null);
      assert.throws(() => value.update(() => []));
      assert.equal(state.value, raw);
    }
  }
});
