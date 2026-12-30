import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { ArticleListItem } from '@/lib/api';
import { radius, text } from '@/theme';
import { ArticlePhoto } from './ArticlePhoto';
import { Text } from './Text';

/** 옆으로 넘기는 작은 글 카드 */
export function ArticleTile({ article, meta }: { article: ArticleListItem; meta: string }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.navigate({ pathname: '/article/[id]', params: { id: article.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}
    >
      <ArticlePhoto url={article.coverImage} style={styles.photo} />
      <Text style={[text.label, { fontWeight: '700' }]}>{article.title}</Text>
      {meta !== '' && <Text style={text.caption}>{meta}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { width: 144, gap: 4 },
  photo: { height: 110, marginBottom: 4, borderRadius: radius.lg },
});
