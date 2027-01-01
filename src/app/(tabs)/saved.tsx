import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SavedList } from '@/components/SavedList';
import { color } from '@/theme';

export default function SavedTab() {
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingTop: top, backgroundColor: color.page }}>
      <SavedList />
    </View>
  );
}
