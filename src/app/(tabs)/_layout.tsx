import { Tabs } from 'expo-router';
import { Bookmark, House, Navigation, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, TABBAR_HEIGHT } from '@/theme';

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.ink,
        tabBarInactiveTintColor: color.sub,
        tabBarStyle: { height: TABBAR_HEIGHT + bottom, paddingTop: 4, borderTopColor: color.hair, backgroundColor: color.page, elevation: 0 },
        tabBarLabelStyle: { fontFamily: 'Pretendard', fontSize: 12, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: '홈', tabBarIcon: ({ color: tint }) => <House size={24} strokeWidth={1.7} color={tint as string} /> }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: '지도',
          tabBarIcon: ({ color: tint, focused }) => <Navigation size={24} strokeWidth={1.7} color={tint as string} fill={focused ? color.ink : 'none'} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: '저장',
          tabBarIcon: ({ color: tint, focused }) => (
            <Bookmark size={24} strokeWidth={1.7} color={tint as string} fill={focused ? color.ink : 'none'} />
          ),
        }}
      />
      <Tabs.Screen
        name="me"
        options={{
          title: '내 정보',
          tabBarIcon: ({ color: tint, focused }) => <User size={24} strokeWidth={1.7} color={tint as string} fill={focused ? color.ink : 'none'} />,
        }}
      />
    </Tabs>
  );
}
