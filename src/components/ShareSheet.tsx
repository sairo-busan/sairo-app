import { Pressable, Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ellipsis, Link, type LucideIcon } from 'lucide-react-native';
import { createStore, useStore } from '@/lib/store';
import { color, GUTTER, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { hideToast, showToast } from './Toast';

type Shared = { title: string; meta: string; image: string | null; url: string };

const store = createStore<Shared | null>(null);

export function openShareSheet(shared: Shared) {
  hideToast();
  store.set(shared);
}

const close = () => store.set(null);

/** 어느 화면에서든 openShareSheet 로 연다 */
export function ShareSheet() {
  const shared = useStore(store);
  if (!shared) return null;
  const { title, meta, image, url } = shared;
  const copy = () => {
    close();
    Clipboard.setStringAsync(url).then(
      () => showToast('링크를 복사했어요'),
      () => showToast('링크를 복사하지 못했어요'),
    );
  };
  const more = () => {
    close();
    Share.share({ message: `${title}\n${url}` }).catch(() => showToast('공유 창을 열지 못했어요'));
  };
  return (
    <Sheet onClose={close}>
      <Text accessibilityRole="header" style={[text.title3, styles.title]}>공유하기</Text>
      <View style={styles.target}>
        {image && <Photo url={image} style={styles.photo} />}
        <View style={{ flex: 1 }}>
          <Text style={text.bodyMedium}>{title}</Text>
          {meta !== '' && <Text style={text.labelSm}>{meta}</Text>}
        </View>
      </View>
      <View style={styles.ways}>
        <Way Icon={Link} label="링크 복사" onPress={copy} />
        <Way Icon={Ellipsis} label="더보기" onPress={more} />
      </View>
    </Sheet>
  );
}

function Way({ Icon, label, onPress }: { Icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.way, pressed && { opacity: 0.6 }]}>
      <View style={styles.circle}>
        <Icon size={24} strokeWidth={1.7} color={color.ink} />
      </View>
      <Text style={[text.caption, { textAlign: 'center', color: color.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: GUTTER, paddingTop: 6, paddingBottom: 12 },
  target: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: GUTTER, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: color.hair },
  photo: { width: 48, height: 48, borderRadius: radius.md },
  ways: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 10, paddingTop: 16 },
  way: { minWidth: 72, alignItems: 'center', gap: 8 },
  circle: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.surface },
});
