import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSaved, withSaved } from './saved.ts';

test('저장하면 맨 앞에 시각과 함께 들어가고, 해제하면 그 장소만 빠진다', () => {
  const a = withSaved([], 'a', true, new Date('2026-12-01T00:00:00Z'));
  const ab = withSaved(a, 'sdsc:b', true, new Date('2026-12-02T00:00:00Z'));
  assert.deepEqual(ab.map((p) => p.id), ['sdsc:b', 'a']);
  assert.equal(ab[0].savedAt, '2026-12-02T00:00:00.000Z');
  assert.deepEqual(withSaved(ab, 'sdsc:b', false), a);
});

test('같은 동작을 다시 해도 결과와 저장 시각이 그대로다', () => {
  const a = withSaved([], 'a', true, new Date('2026-12-01T00:00:00Z'));
  assert.deepEqual(withSaved(a, 'a', true, new Date('2026-12-05T00:00:00Z')), a);
  assert.deepEqual(withSaved([], 'a', false), []);
});

test('기기에서 다시 읽어도 최근 저장순이고, 깨진 값은 버린다', () => {
  const raw = JSON.stringify([
    { id: 'old', savedAt: '2026-12-01T00:00:00.000Z' },
    'legacy-id',
    null,
    { id: 'new', savedAt: '2026-12-03T00:00:00.000Z' },
  ]);
  assert.deepEqual(parseSaved(raw).map((p) => p.id), ['new', 'old']);
  assert.deepEqual(parseSaved(null), []);
  assert.deepEqual(parseSaved('{oops'), []);
  assert.deepEqual(parseSaved('{}'), []);
});
