/** days 는 일차별 장소 ID 를 방문 순서대로 담는다. 일차는 늘 하나 이상이다 */
export type Course = { id: string; name: string; createdAt: string; days: string[][] };

const isCourse = (v: unknown): v is Course => {
  const c = v as Course;
  return (
    typeof c?.id === 'string' &&
    typeof c.name === 'string' &&
    typeof c.createdAt === 'string' &&
    Array.isArray(c.days) &&
    c.days.length > 0 &&
    c.days.every((day) => Array.isArray(day) && day.every((id) => typeof id === 'string'))
  );
};

/** 목록이 아니면 던진다. 읽을 수 없는 코스는 버린다 */
export function parseCourses(raw: string | null): Course[] {
  const value: unknown = JSON.parse(raw ?? '[]');
  if (!Array.isArray(value)) throw new TypeError('courses');
  return value.filter(isCourse);
}

/** 새 코스를 맨 앞에 둔다 */
export function withNewCourse(courses: Course[], id: string, name: string, placeId?: string, now = new Date()): Course[] {
  return [{ id, name: name.trim(), createdAt: now.toISOString(), days: [placeId ? [placeId] : []] }, ...courses];
}

/** 마지막 일차의 맨 뒤에 담는다. 이미 담긴 장소면 그대로 둔다 */
export function withPlace(courses: Course[], courseId: string, placeId: string): Course[] {
  return courses.map((course) =>
    course.id !== courseId || hasPlace(course, placeId)
      ? course
      : { ...course, days: [...course.days.slice(0, -1), [...(course.days.at(-1) ?? []), placeId]] },
  );
}

export const hasPlace = (course: Course, placeId: string) => course.days.some((day) => day.includes(placeId));

/** 하루짜리 코스는 날수를 쓰지 않는다 */
export function courseSummary({ days }: Course): string {
  const places = `장소 ${days.flat().length}곳`;
  return days.length > 1 ? `${days.length}일 · ${places}` : places;
}

/** 편집 화면의 한 줄씩. null 은 일차 제목이고 첫 줄은 늘 1일차 제목이다 */
export type Row = string | null;

export const toRows = (days: string[][]): Row[] => days.flatMap((day) => [null, ...day]);

/** 장소가 다 빠진 일차는 지운다. 장소가 하나도 없으면 빈 하루를 남긴다 */
export function toDays(rows: Row[]): string[][] {
  const days: string[][] = [];
  for (const row of rows) {
    if (row === null) days.push([]);
    else days.at(-1)?.push(row);
  }
  const filled = days.filter((day) => day.length > 0);
  return filled.length > 0 ? filled : [[]];
}

/** 1일차 제목 위로는 올라가지 않는다 */
export function moveRow(rows: Row[], from: number, to: number): Row[] {
  const next = rows.filter((_, i) => i !== from);
  next.splice(Math.max(1, Math.min(to, rows.length - 1)), 0, rows[from]);
  return next;
}
