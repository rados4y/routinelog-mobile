import { Redirect, useLocalSearchParams, router } from 'expo-router';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { localDate } from '../../domain/dates';
import { dateSchema } from '../../domain/models';
import { common, colors } from '../../theme';

const paramsSchema = z.object({ date: dateSchema });

// Previously rendered widgets may still use this URI. Open the same inline
// Daily editor as current widgets rather than a separate quick-entry dialog.
export function WidgetTaskEntryScreen() {
  const parsed = paramsSchema.safeParse(useLocalSearchParams());
  const valid = parsed.success && parsed.data.date >= localDate();
  if (valid)
    return (
      <Redirect
        href={{
          pathname: '/widget-open',
          params: { focus: 'new-task', date: parsed.data.date },
        }}
      />
    );
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        padding: 24,
        gap: 16,
      }}
    >
      <Text accessibilityRole="alert" style={common.text}>
        Select today or a future day in the widget to add a task.
      </Text>
      <Button label="Close" onPress={() => router.replace('/')} />
    </View>
  );
}
