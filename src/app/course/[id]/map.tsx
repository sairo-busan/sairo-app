import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/BackHeader';
import { PlacesMap } from '@/components/PlacesMap';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { reloadCourses, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';

export default function CourseMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const courses = useCourses();
  const course = courses?.find((c) => c.id === id);
  const { rows, failed, retry } = usePlaces(course?.days.flat() ?? []);

  if (!course || rows.some((row) => row.place === undefined)) {
    return (
      <BackHeader>
        {!courses && <LoadError device onRetry={reloadCourses} />}
        {courses && !course && <StateView title="코스를 찾을 수 없어요" body="이 기기에 저장된 코스가 아니에요" />}
        {course && (failed ? <LoadError onRetry={retry} /> : <Skeleton bars={[{ height: 320 }, { height: 52 }, { height: 52 }]} />)}
      </BackHeader>
    );
  }
  const places = new Map(rows.map((row) => [row.id, row.place]));
  return (
    <PlacesMap
      title={course.name}
      route
      groups={course.days.map((day, i) => ({
        chip: `${i + 1}일차`,
        heading: `${i + 1}일차 · 장소 ${day.length}곳`,
        rows: day.map((placeId) => ({ id: placeId, place: places.get(placeId) ?? null })),
      }))}
    />
  );
}
