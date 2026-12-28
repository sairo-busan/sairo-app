import { FlatList, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, CloudRain, LayoutGrid, Snowflake, Sun, type LucideIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArticleCard } from '@/components/ArticleCard';
import { ArticleRow } from '@/components/ArticleRow';
import { Skeleton } from '@/components/Skeleton';
import { LoadError, StateView } from '@/components/StateView';
import { Text } from '@/components/Text';
import { useQuery } from '@/hooks/useQuery';
import { getHomeArticles, type HomeArticles, type Weather } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { currentWeather, joinMeta } from '@/lib/display';
import { color, GUTTER, radius, text } from '@/theme';

const CARD_WIDTH = 268;
const CARD_GAP = 12;
const EDITOR_ROWS = 3;

export default function Home() {
  const { top } = useSafeAreaInsets();
  const query = useQuery('home', getHomeArticles);
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <View style={styles.header}>
        <Text style={styles.logo}>SAIRO</Text>
        <WeatherNow />
      </View>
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
    </View>
  );
}

const SKY_ICON = { clear: Sun, rain: CloudRain, snow: Snowflake };

function WeatherNow() {
  const query = useQuery<Weather>('/api/weather');
  const now = query.status === 'ok' ? currentWeather(query.data.items) : null;
  if (!now) return null;
  const Icon = SKY_ICON[now.sky];
  return (
    <View accessible accessibilityLabel={`부산 ${now.temperature}도`} style={styles.weather}>
      <Text style={text.label}>부산</Text>
      <Icon size={16} strokeWidth={1.7} color={color.ink} />
      <Text style={text.label}>{`${now.temperature}°`}</Text>
    </View>
  );
}

function Articles({ heroes, editors, newCategories }: HomeArticles) {
  const router = useRouter();
  const { width } = useWindowDimensions();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {heroes.length > 0 && (
        <>
          <Text accessibilityRole="header" style={[text.title3, styles.gutter]}>지금 부산은</Text>
          <FlatList
            horizontal
            data={heroes}
            keyExtractor={(article) => article.id}
            renderItem={({ item }) => <ArticleCard article={item} width={CARD_WIDTH} />}
            snapToInterval={CARD_WIDTH + CARD_GAP}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: CARD_GAP, paddingHorizontal: (width - CARD_WIDTH) / 2 }}
            style={styles.carousel}
          />
        </>
      )}

      <Text accessibilityRole="header" style={[text.title3, styles.gutter]}>주제별 여행 글</Text>
      <View style={styles.grid}>
        {CATEGORIES.map(({ name, Icon }) => (
          <Category key={name} name={name} Icon={Icon} isNew={newCategories.includes(name)} onPress={() => router.push({ pathname: '/articles', params: { category: name } })} />
        ))}
        <Category name="전체" Icon={LayoutGrid} onPress={() => router.push('/articles')} />
      </View>

      {editors.length > 0 && (
        <View style={styles.editors}>
          <Pressable
            onPress={() => router.push({ pathname: '/articles', params: { kind: 'editor' } })}
            accessibilityRole="button"
            accessibilityLabel={`에디터 글 전체 ${editors.length}개`}
            style={({ pressed }) => [styles.editorTitle, pressed && { backgroundColor: color.surface }]}
          >
            <Text style={text.title3}>에디터 글</Text>
            <Text style={text.labelSm}>{`전체 ${editors.length}`}</Text>
            <ChevronRight size={20} strokeWidth={1.7} color={color.ink} />
          </Pressable>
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

      <Pressable
        onPress={() => router.push('/articles')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.all, pressed && { backgroundColor: color.surface }]}
      >
        <Text style={text.bodyMedium}>사이로 Pick 전체 보기</Text>
      </Pressable>
    </ScrollView>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: GUTTER, paddingVertical: 12 },
  logo: { ...text.title3, letterSpacing: 1 },
  weather: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  gutter: { paddingHorizontal: GUTTER },
  content: { paddingTop: 12, paddingBottom: 48 },
  carousel: { flexGrow: 0, marginTop: 12, marginBottom: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16, paddingHorizontal: GUTTER - 4, paddingTop: 16 },
  category: { width: '20%', alignItems: 'center', gap: 6 },
  icon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.surface },
  categoryName: { ...text.caption, color: color.ink, textAlign: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.badge },
  badgeText: { ...text.caption, fontSize: 10, lineHeight: 14, fontWeight: '700', color: color.page },
  editors: { gap: 12, paddingHorizontal: GUTTER, paddingTop: 32 },
  editorTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, borderRadius: radius.md },
  all: {
    minHeight: 48,
    marginTop: 16,
    marginHorizontal: GUTTER,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
  },
});
