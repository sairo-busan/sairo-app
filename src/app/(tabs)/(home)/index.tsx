import { useState, type ReactNode } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, CloudRain, LayoutGrid, Search, Snowflake, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArticleCard } from '@/components/ArticleCard';
import { ArticleRow } from '@/components/ArticleRow';
import { HomeTabs } from '@/components/HomeTabs';
import { LinkTab } from '@/components/LinkTab';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { TrendTab } from '@/components/TrendTab';
import { useQuery } from '@/hooks/useQuery';
import { getHomeArticles, type ArticleListItem, type HomeArticles, type Weather } from '@/lib/api';
import { ALL, CATEGORIES } from '@/lib/categories';
import { currentWeather, joinMeta } from '@/lib/display';
import { homeTab, type HomeTab } from '@/lib/homeTab';
import { useStore } from '@/lib/store';
import { color, GUTTER, radius, text } from '@/theme';

const CARD_WIDTH = 268;
const CARD_GAP = 12;
const SLIDE_WIDTH = CARD_WIDTH + CARD_GAP;
const LAPS = 100;
const EDITOR_ROWS = 3;

export default function Home() {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  const tab = useStore(homeTab);
  const [opened, setOpened] = useState<HomeTab[]>([tab]);
  if (!opened.includes(tab)) setOpened([...opened, tab]);
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <Text style={styles.logo}>SAIRO</Text>
        <View style={styles.headerRight}>
          <WeatherNow />
          <Pressable
            onPress={() => router.navigate('/search')}
            accessibilityRole="button"
            accessibilityLabel="여행 글 검색"
            style={({ pressed }) => [styles.search, pressed && { backgroundColor: color.surface }]}
          >
            <Search size={24} strokeWidth={1.7} color={color.ink} />
          </Pressable>
        </View>
      </View>
      <HomeTabs value={tab} />
      {/* 한 번 연 탭은 숨겨만 두어 보던 위치와 입력이 남는다 */}
      {opened.map((name) => {
        const Body = BODIES[name];
        return (
          <View key={name} style={name === tab ? { flex: 1 } : { display: 'none' }}>
            <Body />
          </View>
        );
      })}
    </View>
  );
}

const BODIES: Record<HomeTab, () => ReactNode> = { '사이로 Pick': Pick, 트렌드: TrendTab, '내 장소': LinkTab, 사이로톡: Soon };

function Soon() {
  return (
    <View style={styles.soon}>
      <Text style={[text.body, { color: color.sub }]}>준비 중</Text>
    </View>
  );
}

function Pick() {
  const query = useQuery('home', getHomeArticles);
  return (
    <>
      {query.status === 'loading' && (
        <Skeleton bars={[{ height: 28, width: '60%' }, { height: 358, round: radius.xl2 }, { height: 160 }]} />
      )}
      {(query.status === 'error' || query.status === 'notFound') && <LoadError onRetry={query.retry} />}
      {query.status === 'ok' &&
        (query.data.count > 0 ? (
          <Articles {...query.data} />
        ) : (
          <StateView title="아직 올라온 글이 없어요" body="새 글이 올라오면 여기에서 볼 수 있어요" />
        ))}
    </>
  );
}

const FALLING = { rain: { Icon: CloudRain, name: '비' }, snow: { Icon: Snowflake, name: '눈' } };

function WeatherNow() {
  const query = useQuery<Weather>('/api/weather');
  const now = query.status === 'ok' ? currentWeather(query.data.items) : null;
  if (!now) return null;
  const falling = now.falling && FALLING[now.falling];
  return (
    <View accessible accessibilityLabel={[`부산 ${now.temperature}도`, falling?.name].filter(Boolean).join(', ')} style={styles.weather}>
      <Text style={text.label}>부산</Text>
      {falling && <falling.Icon size={16} strokeWidth={1.7} color={color.ink} />}
      <Text style={text.label}>{`${now.temperature}°`}</Text>
    </View>
  );
}

function Articles({ heroes, editors, newCategories }: HomeArticles) {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {heroes.length > 0 && (
        <>
          <Text accessibilityRole="header" style={[text.title3, styles.gutter]}>지금 부산은</Text>
          <Carousel articles={heroes} />
        </>
      )}

      <Text accessibilityRole="header" style={[text.title3, styles.gutter]}>주제별 여행 글</Text>
      <View style={styles.grid}>
        {CATEGORIES.map(({ name, Icon }) => (
          <Category key={name} name={name} Icon={Icon} isNew={newCategories.includes(name)} onPress={() => router.navigate({ pathname: '/articles', params: { category: name } })} />
        ))}
        <Category name={ALL} Icon={LayoutGrid} onPress={() => router.navigate('/articles')} />
      </View>

      {editors.length > 0 && (
        <View style={styles.editors}>
          <View style={styles.editorsHead}>
            <Text accessibilityRole="header" style={text.title3}>에디터 글</Text>
            <Pressable
              onPress={() => router.navigate({ pathname: '/articles', params: { kind: 'editor' } })}
              accessibilityRole="button"
              accessibilityLabel="에디터 글 전체 보기"
              style={({ pressed }) => [styles.allEditors, pressed && { backgroundColor: color.surface }]}
            >
              <Text style={text.label}>전체 보기</Text>
              <ChevronRight size={18} strokeWidth={1.7} color={color.ink} />
            </Pressable>
          </View>
          {editors.slice(0, EDITOR_ROWS).map((article) => (
            <ArticleRow
              key={article.id}
              article={article}
              overline={article.category}
              meta={joinMeta(article.author, article.placeCount > 0 ? `장소 ${article.placeCount}곳` : null)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

/** 가운데 카드의 양옆에 앞뒤 카드가 보이고, 마지막 다음은 첫 카드다 */
function Carousel({ articles }: { articles: ArticleListItem[] }) {
  const { width } = useWindowDimensions();
  const count = articles.length;
  // ponytail: 양쪽으로 LAPS 바퀴씩 늘어놓은 목록이라 그만큼 넘기면 끝이 있다. 모자라면 LAPS 를 늘린다
  const loops = count > 1;
  const cards = loops ? Array.from({ length: count * LAPS * 2 }, (_, i) => articles[i % count]) : articles;
  const [lap, setLap] = useState(loops ? LAPS : 0);
  return (
    <FlatList
      horizontal
      data={cards}
      extraData={lap}
      keyExtractor={(_, i) => String(i)}
      renderItem={({ item, index }) => {
        // 화면낭독기는 지금 보는 바퀴의 카드만 한 번씩 읽는다
        const repeated = Math.floor(index / count) !== lap;
        return (
          <View accessibilityElementsHidden={repeated} importantForAccessibility={repeated ? 'no-hide-descendants' : 'auto'} style={styles.slide}>
            <ArticleCard article={item} width={CARD_WIDTH} />
          </View>
        );
      }}
      getItemLayout={(_, index) => ({ index, length: SLIDE_WIDTH, offset: SLIDE_WIDTH * index })}
      initialScrollIndex={loops ? count * LAPS : 0}
      initialNumToRender={3}
      onScroll={(e) => setLap(Math.floor(Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH) / count))}
      scrollEventThrottle={32}
      snapToInterval={SLIDE_WIDTH}
      disableIntervalMomentum
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: (width - SLIDE_WIDTH) / 2 }}
      style={styles.carousel}
    />
  );
}

function Category({ name, Icon, isNew, onPress }: { name: string; Icon: LucideIcon; isNew?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={isNew ? `${name}, 새 글` : name}
      style={({ pressed }) => [styles.category, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.icon}>
        <Icon size={28} strokeWidth={1.7} color={color.ink} />
        {isNew && (
          <View style={styles.badge}>
            <Text allowFontScaling={false} style={styles.badgeText}>N</Text>
          </View>
        )}
      </View>
      <Text style={styles.categoryName}>{name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: GUTTER, paddingRight: GUTTER - 12, paddingVertical: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  search: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  logo: { ...text.title3, letterSpacing: 1 },
  weather: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  soon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  gutter: { paddingHorizontal: GUTTER },
  content: { paddingTop: 12, paddingBottom: 48 },
  carousel: { flexGrow: 0, marginTop: 12, marginBottom: 32 },
  slide: { flexDirection: 'row', width: SLIDE_WIDTH, paddingHorizontal: CARD_GAP / 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingHorizontal: GUTTER - 4, paddingTop: 16 },
  category: { width: '20%', alignItems: 'center', gap: 6 },
  icon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.surface },
  categoryName: { ...text.caption, color: color.ink, textAlign: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.badge },
  badgeText: { ...text.caption, fontSize: 10, lineHeight: 14, fontWeight: '700', color: color.page },
  editors: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 32 },
  editorsHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8 },
  allEditors: { flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 48, minHeight: 48, borderRadius: radius.md },
});
