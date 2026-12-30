import Storage from 'expo-sqlite/kv-store';
import { showToast } from '@/components/Toast';
import { hasPlace, parseCourses, withNewCourse, withPlace, type Course } from '@/lib/courses';
import { persisted } from '@/lib/persisted';
import { useStore } from '@/lib/store';

const courses = persisted(Storage, 'courses', parseCourses);

/** null 이면 기기에서 읽지 못한 것이다 */
export const useCourses = () => useStore(courses.store);

export function reloadCourses() {
  if (!courses.load()) showToast('불러오지 못했어요');
}

function save(change: (current: Course[]) => Course[], done: string) {
  try {
    courses.update(change);
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', { label: '다시 시도', onPress: () => save(change, done) });
    return;
  }
  showToast(done);
}

export function addToCourse(course: Course, placeId: string) {
  if (hasPlace(course, placeId)) showToast(`이미 ${course.name}에 담겨 있어요`);
  else save((current) => withPlace(current, course.id, placeId), `${course.name}에 담았어요`);
}

export function createCourse(name: string, placeId: string) {
  const id = Date.now().toString(36);
  save((current) => withNewCourse(current, id, name, placeId), `${name.trim()}에 담았어요`);
}
