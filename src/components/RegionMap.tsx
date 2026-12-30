import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { KakaoMapView, type Coordinate, type KakaoMapViewRef, type LabelStyle } from '@react-native-kakao/map';
import type { Place } from '@/lib/api';
import { ME_IMAGE, PIN_IMAGES, pinOf } from '@/lib/pins';
import { color } from '@/theme';
import { BUSAN, useMapSdk } from './KakaoMap';

export type RegionMapRef = {
  /** 가려지지 않은 범위. minLon,minLat,maxLon,maxLat */
  region: () => Promise<string>;
  moveTo: (to: Coordinate) => void;
};

/** 손으로 움직이면 onMove 를 부른다. 지도 자신은 핀을 다시 찾지 않는다 */
export function RegionMap({ ref, start = BUSAN, places, selected, me, covered, onReady, onMove, onSelect, onFail, style }: {
  ref: Ref<RegionMapRef>;
  start?: Coordinate;
  places: Place[];
  selected: string | null;
  me: Coordinate | null;
  covered: { top: number; bottom: number };
  onReady: () => void;
  onMove: () => void;
  onSelect: (id: string) => void;
  onFail: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const map = useRef<KakaoMapViewRef>(null);
  const started = useMapSdk(onFail);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useImperativeHandle(ref, () => ({
    async region() {
      if (!map.current) throw new Error('지도가 아직 없다');
      const [topLeft, bottomRight] = await Promise.all([
        map.current.screenToCoordinate({ x: 0, y: covered.top }),
        // 오른쪽 끝은 지도 밖으로 쳐서 던진다
        map.current.screenToCoordinate({ x: size.width - 1, y: size.height - covered.bottom }),
      ]);
      return [topLeft.longitude, bottomRight.latitude, bottomRight.longitude, topLeft.latitude].map((n) => n.toFixed(5)).join(',');
    },
    moveTo(to) {
      map.current?.moveCamera({ ...to, zoomLevel: 15 }, { duration: 300 }).catch(() => {});
    },
  }));

  /** 준비됐다는 신호는 카메라가 시작 위치로 가기 전에도 온다. 그때 범위를 읽으면 SDK 의 기본 위치가 나온다 */
  async function untilAtStart() {
    for (let i = 0; i < 40; i++) {
      const at = await map.current?.getCamera().catch(() => null);
      if (at && Math.abs(at.latitude - start.latitude) < 0.1 && Math.abs(at.longitude - start.longitude) < 0.1) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  if (!started) return null;
  return (
    <KakaoMapView
      ref={map}
      style={style}
      onLayout={(e) => setSize(e.nativeEvent.layout)}
      initialCamera={{ latitude: start.latitude, longitude: start.longitude, zoomLevel: 15 }}
      options={{ padding: { ...covered, left: 0, right: 0 }, logo: { gravity: 'bottomLeft', x: 12, y: 8 }, gestures: { rotate: false, tilt: false, rotateZoom: false } }}
      labels={{
        styles: LABEL_STYLES,
        layers: [
          { id: 'me', zOrder: 10001, competition: 'none' },
          { id: 'places', zOrder: 10002, competition: 'none', clickable: true },
        ],
        labels: [
          ...(me ? [{ id: 'me', layerId: 'me', styleId: 'me', coordinate: me }] : []),
          ...places.flatMap(({ contentId, title, placeType, mapX, mapY }) => {
            if (mapX == null || mapY == null) return [];
            const on = contentId === selected;
            const place = { layerId: 'places', coordinate: { latitude: mapY, longitude: mapX }, clickable: true };
            return [
              { ...place, id: contentId, styleId: `${pinOf(placeType)}${on ? ' on' : ''}` },
              { ...place, id: contentId + NAME, styleId: 'name', text: [{ value: title }], pixelOffset: { x: 0, y: on ? 30 : 26 } },
            ];
          }),
        ],
      }}
      onMapReady={() => {
        setReady(true);
        void untilAtStart().then(onReady);
      }}
      onError={() => !ready && onFail()}
      onCameraIdle={({ reason }) => reason === 'gesture' && onMove()}
      onLabelClick={({ id }) => id !== 'me' && onSelect(id.replace(NAME, ''))}
    />
  );
}

const pinStyle = (id: string, uri: string, size: number): LabelStyle => ({
  id,
  levels: [{
    level: 0,
    image: { uri, width: size, height: size },
    anchor: { x: 0.5, y: 0.5 },
  }],
});
/** 그림이 있는 라벨은 글자를 그림 위에 겹쳐 그려, 이름은 따로 둔다 */
const NAME = ' name';
const LABEL_STYLES: LabelStyle[] = [
  { id: 'name', levels: [{ level: 0, anchor: { x: 0.5, y: 0.5 }, textLines: [{ fontSize: 12, color: color.ink, strokeColor: color.page, strokeWidth: 3 }] }] },
  ...PIN_IMAGES.flatMap(({ name, off, on }) => [pinStyle(name, off, 32), pinStyle(`${name} on`, on, 40)]),
  pinStyle('me', ME_IMAGE, 40),
];
