import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchArticles } from './search.ts';

const list = [
  { id: 1, title: '영도 카페 고르기', summary: '바다가 보이는 자리', category: '카페' },
  { id: 2, title: '다대포에서 해 지는 걸 보는 순서', summary: '전망대부터', category: '바다' },
  { id: 3, title: '밤바다 산책', summary: '', category: null },
];
const ids = (query: string) => searchArticles(list, query).map((a) => a.id);

test('제목에 나온 글이 먼저고, 요약과 분류에 나온 글이 뒤따른다', () => assert.deepEqual(ids('바다'), [3, 1, 2]));
test('단어가 모두 나와야 한다', () => {
  assert.deepEqual(ids(' 다대포  순서 '), [2]);
  assert.deepEqual(ids('다대포 카페'), []);
});
test('공백만 있거나 없는 말이면 비어 있다', () => {
  assert.deepEqual(ids('  '), []);
  assert.deepEqual(ids('null'), []);
});
