import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color } from '@/theme';
import { BackHeader } from './BackHeader';
import { Photo } from './Photo';
import { useToastSpace } from './Toast';

const HEADER_HEIGHT = 56;

/** 상세 화면의 틀. photo 가 null 이면 사진 자리에 대체 그림을 두고, 없으면 사진 자리를 만들지 않는다. 사진 위에서는 원형 버튼만 뜨고, 사진을 지나면 본문을 가리지 않게 흰 헤더로 바뀐다 */
export function DetailScreen({ photo, photoHeight = 0, right, onShare, floating, children }: { photo?: string | null; photoHeight?: number; right?: ReactNode; onShare?: () => void; floating?: ReactNode; children: ReactNode }) {
  const toastSpace = useToastSpace();
  const { bottom } = useSafeAreaInsets();
  const [pastPhoto, setPastPhoto] = useState(false);
  return (
    <BackHeader overlay={photo !== undefined ? (pastPhoto ? 'bar' : 'circle') : undefined} right={right} onShare={onShare}>
      <ScrollView
        onScroll={(e) => setPastPhoto(e.nativeEvent.contentOffset.y > photoHeight - HEADER_HEIGHT)}
        scrollEventThrottle={16}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: toastSpace }}
      >
        {photo && <Photo url={photo} style={{ height: photoHeight }} />}
        {photo === null && (
          <View style={[styles.empty, { height: photoHeight }]}>
            <Image source={require('../../assets/place-1x1.svg')} accessible={false} style={styles.drawing} />
          </View>
        )}
        {children}
      </ScrollView>
      {floating && <View pointerEvents="box-none" style={[styles.floating, { bottom: bottom + 16 }]}>{floating}</View>}
    </BackHeader>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface },
  floating: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  drawing: { width: 160, height: 160 },
});
