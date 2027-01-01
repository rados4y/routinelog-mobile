import { useLocalSearchParams, router } from 'expo-router';
import { View, Text } from 'react-native';
import { useRoutines } from '../../store/useRoutines';
import { RoutineInsights } from './RoutineInsights';
import { Button } from '../../components/Button';
import { common, colors } from '../../theme';

// A fresh route per widget tap, independent of filters or the day's schedule.
export function WidgetRoutineInsightsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const routine = useRoutines((state) =>
    state.routines.find((item) => item.id === id && !item.deletedAt),
  );
  const logs = useRoutines((state) => state.logs);
  const close = () => router.replace('/routines');
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        padding: 20,
      }}
    >
      {routine ? (
        <RoutineInsights routine={routine} logs={logs} onClose={close} />
      ) : (
        <>
          <Text accessibilityRole="alert" style={common.text}>
            That routine is no longer available.
          </Text>
          <Button label="Open Routines" onPress={close} />
        </>
      )}
    </View>
  );
}
