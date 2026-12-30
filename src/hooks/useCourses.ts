import Storage from 'expo-sqlite/kv-store';
import { router } from 'expo-router';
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

const viewCourse = (id: string) => ({ label: '코스 보기', onPress: () => router.navigate({ pathname: '/course/[id]', params: { id } }) });

function save(change: (current: Course[]) => Course[], id: string, done: string) {
  try {
    courses.update(change);
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요', { label: '다시 시도', onPress: () => save(change, id, done) });
    return;
  }
  showToast(done, viewCourse(id));
}

export function addToCourse(course: Course, placeId: string) {
  if (hasPlace(course, placeId)) showToast(`이미 ${course.name}에 담겨 있어요`, viewCourse(course.id));
  else save((current) => withPlace(current, course.id, placeId), course.id, `${course.name}에 담았어요`);
}

/** 저장했으면 true */
export function setCourseDays(id: string, days: string[][]): boolean {
  try {
    courses.update((current) => current.map((course) => (course.id === id ? { ...course, days } : course)));
    return true;
  } catch {
    showToast('기기에 저장하지 못했어요. 다시 눌러 주세요');
    return false;
  }
}

/** 저장했으면 true */
export function createCourse(name: string, placeId?: string): boolean {
  const id = Date.now().toString(36);
  try {
    courses.update((current) => withNewCourse(current, id, name, placeId));
  } catch {
    return false;
  }
  showToast(placeId ? `${name.trim()}에 담았어요` : '새 코스를 만들었어요', viewCourse(id));
  return true;
}
