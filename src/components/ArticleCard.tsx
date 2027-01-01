import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import type { ArticleListItem } from '@/lib/api';
import { joinMeta, monthDay } from '@/lib/display';
import { color, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Text } from './Text';

export function ArticleCard({ article }: { article: ArticleListItem }) {
  const router = useRouter();
  const topic = joinMeta(article.category, article.areaNames[0]);
  const byline = joinMeta(article.author, monthDay(article.publishedAt));
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/article/[id]', params: { id: article.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, article.coverImage && styles.withPhoto, pressed && { opacity: 0.8 }]}
    >
      {article.coverImage && <Photo url={article.coverImage} style={StyleSheet.absoluteFill} />}
      {article.placeCount > 0 && (
        <View style={styles.badge}>
          <Text style={[text.caption, { color: color.ink, fontWeight: '500' }]}>{`장소 ${article.placeCount}곳`}</Text>
        </View>
      )}
      <View style={[styles.texts, article.coverImage && styles.textsOnPhoto]}>
        {article.coverImage && (
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.92)', '#ffffff']}
            locations={[0, 0.35, 1]}
            style={StyleSheet.absoluteFill}
          />
        )}
        {topic !== '' && <Text style={[text.caption, styles.dark]}>{topic}</Text>}
        <Text numberOfLines={2} style={text.title2}>{article.title}</Text>
        {article.summary !== '' && <Text style={[text.labelSm, styles.dark]}>{article.summary}</Text>}
        {byline !== '' && <Text style={[text.caption, styles.dark]}>{byline}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { justifyContent: 'space-between', gap: 16, padding: 16, overflow: 'hidden', borderRadius: radius.xl2, backgroundColor: color.surface },
  withPhoto: { minHeight: 358, borderWidth: 1, borderColor: color.hair },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, backgroundColor: color.page },
  texts: { gap: 4 },
  textsOnPhoto: { margin: -16, padding: 16, paddingTop: 88 },
  dark: { color: color.subOnSurface },
});
