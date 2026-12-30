import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import type { ArticleListItem } from '@/lib/api';
import { color, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Text } from './Text';

/** 작은 사진과 제목 두 줄짜리 글 줄. 사진이 없는 글은 대체 그림을 보인다 */
export function ArticleRow({ article, overline, meta }: { article: ArticleListItem; overline?: string | null; meta: string }) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.navigate({ pathname: '/article/[id]', params: { id: article.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
    >
      {article.coverImage ? (
        <Photo url={article.coverImage} style={styles.photo} />
      ) : (
        <Image source={require('../../assets/place-1x1.svg')} accessible={false} style={styles.photo} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        {overline && <Text style={[text.caption, { color: color.ink, fontWeight: '700' }]}>{overline}</Text>}
        <Text style={[text.bodyMedium, { fontWeight: '700' }]}>{article.title}</Text>
        {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4, borderRadius: radius.md },
  photo: { width: 80, height: 80, borderRadius: radius.md },
});
