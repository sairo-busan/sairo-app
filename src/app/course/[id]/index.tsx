import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Map as MapIcon } from 'lucide-react-native';
import { DetailScreen } from '@/components/DetailScreen';
import { MissingRow, PlaceRow } from '@/components/PlaceRow';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { TextButton } from '@/components/TextButton';
import { reloadCourses, useCourses } from '@/hooks/useCourses';
import { usePlaces } from '@/hooks/usePlaces';
import { courseSummary } from '@/lib/courses';
import { toPins } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const courses = useCourses();
  const course = courses?.find((c) => c.id === id);
  const { rows, failed, retry } = usePlaces(course?.days.flat() ?? []);

  if (!course) {
    return (
      <DetailScreen>
        {courses ? <StateView title="코스를 찾을 수 없어요" body="이 기기에 저장된 코스가 아니에요" /> : <LoadError device onRetry={reloadCourses} />}
      </DetailScreen>
    );
  }

  const places = new Map(rows.map((row) => [row.id, row.place]));
  const pending = rows.some((row) => row.place === undefined);
  return (
    <DetailScreen
      right={rows.length > 0 && <TextButton label="편집" onPress={() => router.navigate({ pathname: '/course/[id]/edit', params: { id } })} />}
      floating={
        toPins(rows.map((row) => row.place ?? null)).length > 0 && (
          <Pressable
            onPress={() => router.navigate({ pathname: '/course/[id]/map', params: { id } })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.map, pressed && { backgroundColor: color.press }]}
          >
            <MapIcon size={18} strokeWidth={1.7} color={color.page} />
            <Text style={[text.label, { color: color.page, fontWeight: '700' }]}>지도 보기</Text>
          </Pressable>
        )
      }
    >
      <View style={styles.head}>
        <Text accessibilityRole="header" style={text.title1}>{course.name}</Text>
        <Text style={text.labelSm}>{courseSummary(course)}</Text>
      </View>
      {rows.length === 0 && (
        <StateView
          title="아직 담은 곳이 없어요"
          body="장소에서 「코스에 담기」를 눌러 보세요"
          action={{ label: '여행 글 보러 가기', onPress: () => router.dismissTo('/') }}
        />
      )}
      {rows.some((row) => row.place !== undefined) && course.days.map((day, i) => (
        <View key={i} style={styles.day}>
          {course.days.length > 1 && <Text accessibilityRole="header" style={[text.bodyMedium, styles.dayTitle]}>{`${i + 1}일차`}</Text>}
          {day.map((placeId, j) => {
            const place = places.get(placeId);
            if (place === undefined) return null;
            return place ? <PlaceRow key={placeId} place={place} order={j + 1} /> : <MissingRow key={placeId} id={placeId} order={j + 1} />;
          })}
        </View>
      ))}
      {pending && (failed ? <LoadError onRetry={retry} /> : <Skeleton bars={[{ height: 52 }, { height: 52 }]} />)}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: 2, paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 12 },
  day: { gap: 6, paddingHorizontal: GUTTER - 4, paddingBottom: 16 },
  map: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, borderRadius: radius.full, backgroundColor: color.ink },
  dayTitle: { paddingHorizontal: 4, fontWeight: '700' },
});
