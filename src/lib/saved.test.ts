import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSaved, toggleSaved } from './saved.ts';

test('저장하면 맨 앞에 시각과 함께 들어가고, 다시 누르면 그 장소만 빠진다', () => {
  const a = toggleSaved([], 'a', new Date('2026-12-01T00:00:00Z'));
  const ab = toggleSaved(a, 'sdsc:b', new Date('2026-12-02T00:00:00Z'));
  assert.deepEqual(ab.map((p) => p.id), ['sdsc:b', 'a']);
  assert.equal(ab[0].savedAt, '2026-12-02T00:00:00.000Z');
  assert.deepEqual(toggleSaved(ab, 'sdsc:b'), a);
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
