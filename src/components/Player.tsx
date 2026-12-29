import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useYouTubeEvent, useYouTubePlayer, YoutubeView } from 'react-native-youtube-bridge';
import type { Video } from '@/lib/api';
import { color } from '@/theme';
import { StateView } from './StateView';
import { showToast } from './Toast';

/** 유튜브가 출처로 확인하는 주소 */
const ORIGIN = 'https://cultural-fit-busan.vercel.app';
const SHORT = { width: 225, height: 400 };

/** 플레이어 위에는 아무것도 올리지 않는다. 다른 화면이나 다른 앱으로 가면 멈춘다 */
export function Player({ video }: { video: Video }) {
  const { width } = useWindowDimensions();
  const [failed, setFailed] = useState(!video.embeddable);
  const player = useYouTubePlayer(video.videoId, { playsinline: true, controls: true, rel: false, origin: ORIGIN });
  useYouTubeEvent(player, 'error', () => setFailed(true));

  useFocusEffect(useCallback(() => () => void player.pause(), [player]));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') player.pause();
    });
    return () => subscription.remove();
  }, [player]);

  if (failed) {
    return (
      <View style={styles.failed}>
        <StateView
          title="앱에서 재생할 수 없는 영상이에요"
          body="YouTube에서 볼 수 있어요"
          action={{
            label: 'YouTube에서 보기',
            onPress: () => void Linking.openURL(`https://www.youtube.com/watch?v=${video.videoId}`).catch(() => showToast('YouTube를 열지 못했어요')),
          }}
        />
      </View>
    );
  }
  const size = video.isShort ? SHORT : { width, height: (width * 9) / 16 };
  return (
    <View style={styles.stage}>
      <YoutubeView player={player} width={size.width} height={size.height} webViewUrl={ORIGIN} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', backgroundColor: color.ink },
  failed: { minHeight: 220, backgroundColor: color.surface },
});
