import assert from 'node:assert/strict';
import { test } from 'node:test';
import { courseSummary, moveRow, parseCourses, toDays, toRows, withNewCourse, withPlace, type Course } from './courses.ts';

const trip: Course = { id: 'a', name: '부산 1박 2일', createdAt: '2026-12-01T00:00:00.000Z', days: [['p1', 'p2'], ['p3']] };

test('새 장소는 마지막 일차의 맨 뒤에 들어가고, 이미 담긴 장소는 다시 담지 않는다', () => {
  const [added] = withPlace([trip], 'a', 'p4');
  assert.deepEqual(added.days, [['p1', 'p2'], ['p3', 'p4']]);
  assert.deepEqual(withPlace([added], 'a', 'p1'), [added]);
  assert.deepEqual(withPlace([trip], 'b', 'p4'), [trip]);
});

test('새 코스는 맨 앞에 하루짜리로 만들어진다', () => {
  const [first, second] = withNewCourse([trip], 'n', ' 산책 ', 'p9');
  assert.deepEqual([first.name, first.days, second], ['산책', [['p9']], trip]);
  assert.deepEqual(withNewCourse([], 'n', '빈 코스')[0].days, [[]]);
});

test('기기에서 다시 읽고, 깨진 값은 버린다', () => {
  assert.deepEqual(parseCourses(JSON.stringify([trip, { id: 'x', days: [] }, null])), [trip]);
  assert.deepEqual(parseCourses(null), []);
});

test('하루짜리 코스는 날수를 쓰지 않는다', () => {
  assert.equal(courseSummary(trip), '2일 · 장소 3곳');
  assert.equal(courseSummary({ ...trip, days: [['p1']] }), '장소 1곳');
});

test('편집에서 일차 사이로 옮기고, 빈 일차는 지운다', () => {
  const rows = toRows(trip.days);
  assert.deepEqual(rows, [null, 'p1', 'p2', null, 'p3']);
  assert.deepEqual(toDays(moveRow(rows, 2, 4)), [['p1'], ['p3', 'p2']]);
  assert.deepEqual(toDays(moveRow(rows, 2, 3)), [['p1'], ['p2', 'p3']]);
  assert.deepEqual(moveRow(rows, 1, 0), rows);
  assert.deepEqual(toDays(moveRow(rows, 4, 1)), [['p3', 'p1', 'p2']]);
  assert.deepEqual(toDays([null, null]), [[]]);
});
