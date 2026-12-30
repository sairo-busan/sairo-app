import { Pressable, StyleSheet } from 'react-native';
import { Heart } from 'lucide-react-native';
import { setVideoLiked, useLiked } from '@/hooks/useLiked';
import { color, radius, text } from '@/theme';
import { Text } from './Text';

/** 색이 아니라 채움으로 가른다 */
export function LikeButton({ id }: { id: string }) {
  const liked = useLiked(id);
  return (
    <Pressable
      onPress={() => setVideoLiked(id, !liked)}
      accessibilityRole="button"
      accessibilityState={{ selected: liked }}
      accessibilityLabel={liked ? '좋아요 취소' : '좋아요'}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: color.surface }]}
    >
      <Heart size={24} strokeWidth={1.7} color={color.ink} fill={liked ? color.ink : 'none'} />
      <Text style={[text.caption, { color: color.ink }]}>좋아요</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: radius.md },
});
