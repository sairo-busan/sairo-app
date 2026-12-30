import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { initializeKakaoMapSDK, KakaoMapView, type KakaoMapViewRef, type LabelStyle, type RouteStyleSet } from '@react-native-kakao/map';
import { color } from '@/theme';

export type Pin = { id: string; latitude: number; longitude: number; order?: number };

const KEY = process.env.EXPO_PUBLIC_KAKAO_NATIVE_KEY;
let starting: Promise<void> | undefined;
const start = () => (starting ??= KEY ? initializeKakaoMapSDK(KEY) : Promise.reject(new Error('EXPO_PUBLIC_KAKAO_NATIVE_KEY 가 비어 있다')));

/** 지도를 그릴 준비가 되면 true. 키가 없거나 시작하지 못하면 onFail 을 부른다 */
export function useMapSdk(onFail: () => void) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    start().then(() => setStarted(true), onFail);
  }, [onFail]);
  return started;
}

/** 핀이 모두 들어오게 여는 지도. covered 는 위아래에서 다른 요소가 덮는 높이로, 핀과 로고가 그 밖에 놓인다. route 면 핀을 받은 순서대로 점선으로 잇는다. 지도를 못 그리면 onFail 을 부른다 */
export function KakaoMap({ pins, route, still, covered = NOTHING, onFail, style }: { pins: Pin[]; route?: boolean; still?: boolean; covered?: { top: number; bottom: number }; onFail: () => void; style?: StyleProp<ViewStyle> }) {
  const map = useRef<KakaoMapViewRef>(null);
  const started = useMapSdk(onFail);
  const [ready, setReady] = useState(false);
  const places = JSON.stringify(pins.map(({ latitude, longitude }) => ({ latitude, longitude })));

  useEffect(() => {
    const coordinates = JSON.parse(places);
    if (!ready || coordinates.length < 2) return;
    map.current?.executeCameraCommand({ type: 'fit', coordinates, padding: 40, levelLimit: 17 }).catch(() => {});
  }, [ready, places, covered.top]);

  if (!started) return <View style={[styles.loading, style]} />;
  return (
    <KakaoMapView
      ref={map}
      style={[styles.loading, style]}
      initialCamera={{ ...(pins[0] ?? BUSAN), zoomLevel: 16 }}
      options={{ padding: { ...covered, left: 0, right: 0 }, gestures: still ? STILL : { rotate: false, tilt: false, rotateZoom: false } }}
      labels={{
        styles: LABEL_STYLES,
        layers: [{ id: 'pins', zOrder: 10001, competition: 'none' }],
        labels: pins.map(({ id, latitude, longitude, order }) => ({
          id,
          layerId: 'pins',
          styleId: order ? 'order' : 'dot',
          coordinate: { latitude, longitude },
          text: order ? [{ value: String(order) }] : undefined,
        })),
      }}
      routes={{
        styleSets: DASHED,
        layers: [{ id: 'route' }],
        routes: route && pins.length > 1 ? [{ id: 'route', layerId: 'route', styleSetId: 'dashed', segments: [{ coordinates: JSON.parse(places) }] }] : [],
      }}
      onMapReady={() => setReady(true)}
      onError={() => !ready && onFail()}
    />
  );
}

const NOTHING = { top: 0, bottom: 0 };
export const BUSAN = { latitude: 35.1016, longitude: 129.0261 };
const STILL = { pan: false, zoom: false, rotate: false, tilt: false, rotateZoom: false, doubleTapZoomIn: false, twoFingerTapZoomOut: false, longTapAndDrag: false, oneFingerZoom: false };
const PIN = Image.resolveAssetSource(require('../../assets/map-pin.png'))!.uri;
const DASH = Image.resolveAssetSource(require('../../assets/map-dash.png'))!.uri;
const LABEL_STYLES: LabelStyle[] = [
  { id: 'order', levels: [{ level: 0, image: { uri: PIN, width: 30, height: 30 }, anchor: { x: 0.5, y: 0.5 }, textLayout: 'center', textLines: [{ fontSize: 13, color: color.page }] }] },
  { id: 'dot', levels: [{ level: 0, image: { uri: PIN, width: 18, height: 18 }, anchor: { x: 0.5, y: 0.5 } }] },
];
const DASHED: RouteStyleSet[] = [
  { id: 'dashed', styles: [{ levels: [{ level: 0, width: 6, color: '#00000000', patternIndex: 0 }] }], patterns: [{ image: { uri: DASH }, distance: 6 }] },
];

const styles = StyleSheet.create({ loading: { backgroundColor: color.surface } });
