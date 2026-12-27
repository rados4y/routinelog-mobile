import { Component, useEffect, type ReactNode } from 'react';
import { BackHandler, Text, View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useRoutines } from '../../store/useRoutines';
import { parseQuickEntryUri } from './model';
import { ComposerCard } from './ComposerCard';
import { ComposerFrame } from './ComposerFrame';
import { Button } from '../../components/Button';
import { colors, common } from '../../theme';
import { localDate } from '../../domain/dates';

const close = () => BackHandler.exitApp();
export function QuickEntryRoot({ initialUri = '' }: { initialUri?: string }) {
  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ComposerErrorBoundary>
        <NativeComposer initialUri={initialUri} />
      </ComposerErrorBoundary>
    </SafeAreaProvider>
  );
}
class ComposerErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <ComposerFrame onClose={close}>
        <View style={[common.card, { margin: 12 }]}>
          <Text accessibilityRole="alert" style={common.text}>
            Could not open the composer. Your saved data remains on this device.
          </Text>
          <Button label="Close composer" onPress={close} />
        </View>
      </ComposerFrame>
    ) : (
      this.props.children
    );
  }
}
function NativeComposer({ initialUri }: { initialUri: string }) {
  const ready = useRoutines((state) => state.ready);
  const loading = useRoutines((state) => state.loading);
  const error = useRoutines((state) => state.error);
  const load = useRoutines((state) => state.load);
  const entry = parseQuickEntryUri(initialUri);
  const valid =
    entry !== null && (entry.kind === 'note' || entry.date >= localDate());
  useEffect(() => {
    if (valid && !ready) void load();
  }, [load, ready, valid]);
  if (valid && ready)
    return (
      <ComposerCard
        key={`${entry.kind}:${entry.date}`}
        entry={entry}
        onClose={close}
      />
    );
  return (
    <ComposerFrame onClose={close}>
      <View style={[common.card, { margin: 12 }]}>
        {loading && <ActivityIndicator color={colors.accent} />}
        <Text
          accessibilityRole={error || !valid ? 'alert' : 'text'}
          style={common.text}
        >
          {!valid
            ? 'Select a valid date. New tasks must be for today or a future day.'
            : error || 'Loading your saved data…'}
        </Text>
        {!!error && <Button label="Try again" onPress={() => void load()} />}
        <Button label="Close composer" onPress={close} />
      </View>
    </ComposerFrame>
  );
}
