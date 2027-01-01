import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Navigation, RotateCcw, X } from 'lucide-react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CategoryChips } from './CategoryChips';
import { MapButton } from './MapButton';
import { MapSheet, SheetScroll } from './MapSheet';
import { PlaceBody } from './PlaceBody';
import { SearchField, SearchResults } from './PlaceSearch';
import { RegionMap, type RegionMapRef } from './RegionMap';
import { Skeleton } from './Skeleton';
import { LoadError, StateView } from './StateView';
import { Text } from './Text';
import { showToast, useToastSpace } from './Toast';
import { VideoCard, VideoCardSkeleton } from './VideoCard';
import { VideoGrid, VideoGridSkeleton } from './VideoGrid';
import { useQuery } from '@/hooks/useQuery';
import { getRegion, type Place, type PlaceDetail, type RegionVideo } from '@/lib/api';
import { ALL } from '@/lib/categories';
import { toPins } from '@/lib/display';
import { menuHidden } from '@/lib/tabBar';
import { color, GUTTER, radius, TABBAR_HEIGHT, text } from '@/theme';

/** 지도의 범위를 알 수 없을 때 찾을 범위. 부산 전체다 */
const BUSAN_BOX = '128.74,34.98,129.32,35.40';

/** 반쯤 올라온 창의 가로 줄에 놓는 릴스 카드 */
const CARD = { width: 140, height: 148 };

/** 실내에서는 위치가 끝내 오지 않을 수 있다 */
const giveUp = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error('위치 시간 초과')), 10_000));

/** 카카오 지도는 한국 밖을 빈 면으로 그린다 */
const inKorea = ({ latitude, longitude }: { latitude: number; longitude: number }) => latitude > 33 && latitude < 39 && longitude > 124 && longitude < 132;

/** start 를 주면 탭이 아니라 쌓인 화면이다. 그 장소를 고른 채로 열고, 뒤로 가면 온 곳으로 돌아간다 */
export function MapScreen({ start }: { start?: Place }) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const map = useRef<RegionMapRef>(null);
  const [height, setHeight] = useState(0);
  const [headHeight, setHeadHeight] = useState(0);
  const [failed, setFailed] = useState(false);
  const [region, setRegion] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);
  const [category, setCategory] = useState(ALL);
  const [selected, setSelected] = useState<string | null>(start?.contentId ?? null);
  const [full, setFull] = useState(false);
  const [word, setWord] = useState('');
  /** 검색해서 고른 장소. 지금 범위 밖이어도 핀을 둔다 */
  const [found, setFound] = useState<Place | null>(start ?? null);
  const [me, setMe] = useState<{ latitude: number; longitude: number } | null>(null);
  const query = useQuery(region && new URLSearchParams({ bbox: region, ...(category !== ALL && { category }) }).toString(), getRegion);

  const over = top + headHeight;
  const searching = word.trim() !== '';
  const inRegion = query.status === 'ok' ? query.data.places : [];
  /** 지도 탭의 화면은 하단 메뉴 뒤까지 이어진다 */
  const menu = start ? 0 : TABBAR_HEIGHT + bottom;
  const half = Math.round((height - menu) * 0.45) + menu;
  const covered = full && selected !== null;
  useEffect(() => {
    if (menu > 0) menuHidden.set(covered);
  }, [covered, menu]);
  const onFail = useCallback(() => {
    setFailed(true);
    setRegion(BUSAN_BOX);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!word && !full && (!selected || selected === start?.contentId)) return;
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        if (word) setWord('');
        else if (full) setFull(false);
        else setSelected(null);
        return true;
      });
      return () => back.remove();
    }, [word, full, selected, start]),
  );

  async function load() {
    const next = await map.current?.region().catch(() => null);
    setMoved(false);
    setRegion(next ?? BUSAN_BOX);
  }

  function search() {
    setSelected(null);
    setFound(null);
    void load();
  }

  function pick(place: Place) {
    Keyboard.dismiss();
    setWord('');
    setFull(false);
    setCategory(ALL);
    setFound(place);
    setSelected(place.contentId);
    if (place.mapX == null || place.mapY == null) return;
    setMoved(true);
    map.current?.moveTo({ latitude: place.mapY, longitude: place.mapX });
  }

  async function goToMe() {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        showToast('위치 권한이 꺼져 있어요', permission.canAskAgain ? undefined : { label: '설정 열기', onPress: () => void Linking.openSettings() });
        return;
      }
      const { coords } = (await Location.getLastKnownPositionAsync({ maxAge: 60_000 })) ?? (await Promise.race([Location.getCurrentPositionAsync(), giveUp()]));
      const here = { latitude: coords.latitude, longitude: coords.longitude };
      if (!inKorea(here)) {
        showToast('지금 위치는 지도에서 볼 수 없어요');
        return;
      }
      setMe(here);
      setMoved(true);
      map.current?.moveTo(here);
    } catch {
      showToast('지금 위치를 찾지 못했어요');
    }
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.surface }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {failed && (
        <View style={[styles.failed, { top: over, bottom: half }]}>
          <Text style={[text.body, { color: color.sub }]}>지도를 불러오지 못했어요</Text>
        </View>
      )}
      {!failed && height > 0 && headHeight > 0 && (
        <RegionMap
          ref={map}
          places={found && !inRegion.some((place) => place.contentId === found.contentId) ? [...inRegion, found] : inRegion}
          selected={selected}
          me={me}
          covered={{ top: over, bottom: half }}
          start={toPins([start ?? null])[0]}
          onReady={load}
          onMove={() => setMoved(true)}
          onSelect={setSelected}
          onFail={onFail}
          style={StyleSheet.absoluteFill}
        />
      )}
      {moved && !full && !searching && (
        <View pointerEvents="box-none" style={[styles.search, { top: over }]}>
          <Pressable onPress={search} accessibilityRole="button" style={({ pressed }) => [styles.searchButton, pressed && { backgroundColor: color.surface }]}>
            <RotateCcw size={16} strokeWidth={1.7} color={color.ink} />
            <Text style={[text.label, { fontWeight: '700' }]}>이 지역에서 검색</Text>
          </Pressable>
        </View>
      )}
      {!failed && !full && !searching && (
        <Pressable
          onPress={goToMe}
          accessibilityRole="button"
          accessibilityLabel="지금 위치로"
          style={({ pressed }) => [styles.me, { bottom: half + 12 }, pressed && { backgroundColor: color.surface }]}
        >
          <Navigation size={20} strokeWidth={1.7} color={color.ink} fill={color.ink} />
        </Pressable>
      )}
      {searching && (
        <View style={[StyleSheet.absoluteFill, { paddingTop: over, paddingBottom: menu, backgroundColor: color.page }]}>
          <SearchResults word={word.trim()} onPick={pick} />
        </View>
      )}
      <View
        onLayout={(e) => setHeadHeight(e.nativeEvent.layout.height)}
        importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={covered}
        style={[styles.head, { top }]}
      >
        <View style={styles.searchRow}>
          {start && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              style={({ pressed }) => [styles.back, pressed && { backgroundColor: color.surface }]}
            >
              <ChevronLeft size={20} strokeWidth={1.7} color={color.ink} />
            </Pressable>
          )}
          <SearchField value={word} onChange={setWord} />
        </View>
        <CategoryChips
          value={category}
          onChange={(name) => {
            setWord('');
            setSelected(null);
            setFound(null);
            setCategory(name);
          }}
        />
      </View>
      {height > 0 && !searching && (
        <MapSheet
          half={half}
          max={selected ? height : height - over}
          cover={selected ? top : undefined}
          menu={menu}
          full={full}
          onFull={setFull}
          head={
            selected ? (
              <Pressable
                onPress={() => {
                  setFull(false);
                  setSelected(null);
                }}
                accessibilityRole="button"
                accessibilityLabel="닫기"
                style={({ pressed }) => [styles.close, full && { top }, pressed && { backgroundColor: color.surface }]}
              >
                <X size={24} strokeWidth={1.7} color={color.ink} />
              </Pressable>
            ) : (
              <Text accessibilityRole="header" style={[text.title3, styles.title]}>
                {query.status === 'ok' ? `이 지역 릴스 ${query.data.videos.length}개` : '이 지역 릴스'}
              </Text>
            )
          }
        >
          {selected ? (
            <SelectedPlace key={selected} id={selected} />
          ) : (
            <>
              {query.status === 'loading' && (full ? <VideoGridSkeleton where /> : <ReelsRowSkeleton />)}
              {(query.status === 'error' || query.status === 'notFound') && <SheetScroll><LoadError onRetry={query.retry} /></SheetScroll>}
              {query.status === 'ok' && <Reels videos={query.data.videos} full={full} />}
            </>
          )}
          {full && (
            <View pointerEvents="box-none" style={[styles.toMap, { bottom: (selected ? bottom : menu || bottom) + 16 }]}>
              <MapButton onPress={() => setFull(false)} />
            </View>
          )}
        </MapSheet>
      )}
    </GestureHandlerRootView>
  );
}

function Reels({ videos, full }: { videos: RegionVideo[]; full: boolean }) {
  if (videos.length === 0) {
    return (
      <SheetScroll>
        <StateView title="이 지역에는 아직 릴스가 없어요" body="지도를 옮겨 다른 지역을 찾아보세요" />
      </SheetScroll>
    );
  }
  return full ? (
    <VideoGrid Scroll={SheetScroll} videos={videos} whereOf={whereOf} />
  ) : (
    <SheetScroll>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {videos.map((video) => <VideoCard key={video.videoId} video={video} where={whereOf(video)} width={CARD.width} height={CARD.height} />)}
      </ScrollView>
    </SheetScroll>
  );
}

function ReelsRowSkeleton() {
  return (
    <View accessible accessibilityLabel="불러오고 있어요" style={styles.row}>
      {[0, 1, 2, 3].map((i) => <VideoCardSkeleton key={i} where width={CARD.width} height={CARD.height} />)}
    </View>
  );
}

/** "국제시장 외 1곳" */
const whereOf = ({ places }: RegionVideo) => (places.length > 1 ? `${places[0].title} 외 ${places.length - 1}곳` : places[0]?.title);

function SelectedPlace({ id }: { id: string }) {
  const toastSpace = useToastSpace();
  const query = useQuery<PlaceDetail>(`/api/place/${id}`);
  return (
    <SheetScroll contentContainerStyle={{ paddingBottom: toastSpace }}>
      {query.status === 'loading' && <Skeleton bars={[{ height: 38, width: '60%' }, { height: 24, width: '80%' }]} />}
      {query.status === 'error' && <LoadError onRetry={query.retry} />}
      {query.status === 'notFound' && <StateView title="장소를 찾을 수 없어요" body="장소 정보가 아직 준비되지 않았어요" />}
      {query.status === 'ok' && <PlaceBody place={query.data} />}
    </SheetScroll>
  );
}

const styles = StyleSheet.create({
  failed: { position: 'absolute', left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  head: { position: 'absolute', left: 0, right: 0, paddingTop: 8 },
  searchRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  search: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  searchButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  me: { position: 'absolute', right: 16, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.line, borderRadius: radius.full, backgroundColor: color.page },
  title: { paddingHorizontal: GUTTER, paddingBottom: 12 },
  close: { position: 'absolute', top: 20, right: 8, zIndex: 1, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: GUTTER, paddingBottom: 16 },
  toMap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
