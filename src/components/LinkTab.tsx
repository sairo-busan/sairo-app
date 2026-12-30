import { useState } from 'react';
import { Keyboard, Linking, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { ArrowUpRight, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { useQuery } from '@/hooks/useQuery';
import type { LinkCandidate, LinkResult } from '@/lib/api';
import { isLink } from '@/lib/link';
import { color, GUTTER, radius, text } from '@/theme';
import { Photo } from './Photo';
import { Skeleton } from './Skeleton';
import { StateView } from './StateView';
import { Text } from './Text';
import { showToast } from './Toast';

/** 결과는 샘플이다. 입력한 링크는 서버로 보내지 않고 「원본 링크」를 열 때만 쓴다 */
export function LinkTab() {
  const [input, setInput] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const typed = input.trim();

  const change = (value: string) => {
    setInput(value);
    setLink(null);
    setInvalid(false);
  };
  const paste = () => {
    Clipboard.getStringAsync().then(
      (copied) => (copied.trim() ? change(copied.trim()) : showToast('복사한 링크가 없어요')),
      () => showToast('붙여넣지 못했어요'),
    );
  };
  const find = () => {
    if (!typed) return;
    Keyboard.dismiss();
    setInvalid(!isLink(typed));
    setLink(isLink(typed) ? typed : null);
  };

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={text.title3}>영상 링크로 장소 찾기</Text>
      <View style={styles.field}>
        <TextInput
          value={input}
          onChangeText={change}
          onSubmitEditing={find}
          placeholder="영상 링크 입력"
          placeholderTextColor={color.sub}
          accessibilityLabel="영상 링크 입력"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="search"
          style={[text.body, styles.input]}
        />
        <Pressable onPress={paste} accessibilityRole="button" style={({ pressed }) => [styles.paste, pressed && { backgroundColor: color.surface }]}>
          <Text style={text.label}>붙여넣기</Text>
        </Pressable>
      </View>
      {invalid && (
        <View accessibilityLiveRegion="polite">
          <Text style={[text.labelSm, { color: color.badge }]}>https://로 시작하는 링크를 넣어 주세요</Text>
        </View>
      )}
      <Pressable
        onPress={find}
        disabled={!typed}
        accessibilityRole="button"
        accessibilityState={{ disabled: !typed }}
        style={({ pressed }) => [styles.find, pressed && { backgroundColor: color.press }, !typed && { backgroundColor: color.hair }]}
      >
        <Text style={[text.bodyMedium, { fontWeight: '700', color: typed ? color.page : color.sub }]}>장소 찾기</Text>
      </Pressable>
      <Text style={text.labelSm}>예시 · 입력한 링크를 실제로 분석하지 않아요</Text>
      {link && <Found key={link} link={link} />}
    </ScrollView>
  );
}

function Found({ link }: { link: string }) {
  const query = useQuery<LinkResult>('/api/link-resolve');
  if (query.status === 'loading') return <View style={styles.loading}><Skeleton bars={[{ height: 28, width: '40%' }, { height: 52 }, { height: 52 }]} /></View>;
  if (query.status !== 'ok') return <StateView title="장소를 불러오지 못했어요" action={{ label: '다시 시도', onPress: query.retry }} />;
  const { candidates } = query.data;
  if (candidates.length === 0) return <StateView title="찾은 장소가 없어요" body="다른 링크로 다시 찾아 보세요" />;
  return (
    <View style={{ paddingTop: 24 }}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={text.title3}>찾은 장소</Text>
        <View style={styles.sample}>
          <Text style={[text.caption, { color: color.ink }]}>예시</Text>
        </View>
      </View>
      {candidates.map((candidate, i) => <Candidate key={i} candidate={candidate} link={link} />)}
    </View>
  );
}

/** 앱에 있는 장소면 상세로, 아니면 입력한 링크로 간다 */
function Candidate({ candidate: { name, place }, link }: { candidate: LinkCandidate; link: string }) {
  const router = useRouter();
  return place ? (
    <Row
      name={place.title}
      detail={place.addr1?.replace(/^부산광역시/, '부산') ?? null}
      image={place.firstImage}
      action="상세 보기"
      Icon={ChevronRight}
      onPress={() => router.navigate({ pathname: '/place/[id]', params: { id: place.placeId } })}
    />
  ) : (
    <Row
      name={name}
      detail="연결된 장소 없음"
      image={null}
      action="원본 링크"
      Icon={ArrowUpRight}
      onPress={() => void Linking.openURL(link).catch(() => showToast('링크를 열지 못했어요'))}
    />
  );
}

function Row({ name, detail, image, action, Icon, onPress }: { name: string; detail: string | null; image: string | null; action: string; Icon: LucideIcon; onPress: () => void }) {
  const { fontScale } = useWindowDimensions();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[name, detail, action].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surface }]}
    >
      <Photo url={image} style={styles.photo} />
      <View style={[styles.info, fontScale <= 1.3 && styles.inline]}>
        <View style={{ flexShrink: 1 }}>
          <Text style={text.bodyMedium}>{name}</Text>
          <Text style={text.labelSm}>{detail}</Text>
        </View>
        <View style={styles.action}>
          <Text style={text.label}>{action}</Text>
          <Icon size={16} strokeWidth={1.7} color={color.ink} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: 12, paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 48 },
  field: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 14, paddingVertical: 0, lineHeight: undefined, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg },
  paste: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg },
  find: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: radius.lg, backgroundColor: color.ink },
  loading: { marginHorizontal: -GUTTER, paddingTop: 24 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sample: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: color.surface },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: color.hair },
  photo: { width: 52, height: 52, borderRadius: radius.md },
  info: { flex: 1, gap: 4 },
  inline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
