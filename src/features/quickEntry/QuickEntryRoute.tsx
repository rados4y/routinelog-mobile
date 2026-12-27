import { useEffect, useRef } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { quickEntrySchema } from './model';
import { useQuickEntry } from './store';
import { colors, common } from '../../theme';
import { localDate } from '../../domain/dates';
import { Button } from '../../components/Button';

export function QuickEntryRoute() {
  const params = useLocalSearchParams();
  const parsed = quickEntrySchema.safeParse(params);
  const valid =
    parsed.success &&
    (parsed.data.kind === 'note' || parsed.data.date >= localDate());
  const handled = useRef(false);
  useEffect(() => {
    if (handled.current || !valid || !parsed.success) return;
    handled.current = true;
    useQuickEntry.getState().open(parsed.data);
    router.replace('/');
  }, [parsed, valid]);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        gap: 12,
      }}
    >
      {valid ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <>
          <Text accessibilityRole="alert" style={common.text}>
            Select a valid date. New tasks must be for today or a future day.
          </Text>
          <Button label="Back to Today" onPress={() => router.replace('/')} />
        </>
      )}
    </View>
  );
}
