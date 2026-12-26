import { useLocalSearchParams, router } from 'expo-router';
import { BackHandler, Keyboard, Platform, Text, View } from 'react-native';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { localDate } from '../../domain/dates';
import { dateSchema } from '../../domain/models';
import { common, colors } from '../../theme';
import { TaskEditor } from './TaskEditor';

const paramsSchema = z.object({ date: dateSchema });

// App widgets use RemoteViews, which do not support EditText. This route opens
// only the focused composer and returns to the launcher after save/cancel.
export function WidgetTaskEntryScreen() {
  const parsed = paramsSchema.safeParse(useLocalSearchParams());
  const close = () => {
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace('/');
    if (Platform.OS === 'android')
      requestAnimationFrame(() => BackHandler.exitApp());
  };
  const valid = parsed.success && parsed.data.date >= localDate();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {valid ? (
        <TaskEditor
          key={parsed.data.date}
          date={parsed.data.date}
          onClose={close}
        />
      ) : (
        <View
          style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}
        >
          <Text accessibilityRole="alert" style={common.text}>
            Select today or a future day in the widget to add a task.
          </Text>
          <Button label="Close" onPress={close} />
        </View>
      )}
    </View>
  );
}
