import { Pressable, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Bookmark, House, Navigation, Plus, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { openCourseSheet } from '@/components/CourseSheet';
import { color, radius, TABBAR_HEIGHT } from '@/theme';

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.ink,
        tabBarInactiveTintColor: color.sub,
        tabBarStyle: { height: TABBAR_HEIGHT + bottom, paddingTop: 4, borderTopColor: color.hair, backgroundColor: color.page, elevation: 0 },
        tabBarLabelStyle: { fontFamily: 'Pretendard', fontSize: 12, fontWeight: '500', marginHorizontal: -5 },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{ title: '홈', tabBarIcon: ({ color: tint }) => <House size={24} strokeWidth={1.7} color={tint as string} /> }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: '지도',
          tabBarIcon: ({ color: tint, focused }) => <Navigation size={24} strokeWidth={1.7} color={tint as string} fill={focused ? color.ink : 'none'} />,
        }}
      />
      <Tabs.Screen name="new" options={{ tabBarButton: NewCourseButton }} />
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

function NewCourseButton() {
  return (
    <Pressable onPress={() => openCourseSheet()} accessibilityRole="button" accessibilityLabel="새 코스 만들기" style={styles.button}>
      {({ pressed }) => (
        <View style={[styles.circle, pressed && { backgroundColor: color.press }]}>
          <Plus size={20} strokeWidth={1.7} color={color.page} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full, backgroundColor: color.ink },
});
