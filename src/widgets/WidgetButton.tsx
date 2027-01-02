import { useState } from 'react';
import { Text } from 'react-native';
import { ToolButton } from '../components/HabitScreen';
import { Button } from '../components/Button';
import { Sheet } from '../components/Sheet';
import { colors, common } from '../theme';
import { isWidgetAvailable, pinTodayWidget } from './bridge';

export function WidgetButton({ full = false }: { full?: boolean }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const add = async () => {
    if (busy) return;
    if (!isWidgetAvailable()) {
      setMessage(
        'Home-screen widgets are available in the Android app. Install the latest RoutineLog Android update, then choose Add widget.',
      );
      return;
    }
    setBusy(true);
    try {
      if (!(await pinTodayWidget()))
        setMessage(
          'Long-press an empty area on your Android home screen, choose Widgets, then RoutineLog Today.',
        );
    } catch {
      setMessage(
        'The launcher could not add the widget. Long-press your home screen and choose Widgets → RoutineLog Today.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {full ? (
        <Button
          label="Add home-screen widget"
          icon="widget"
          disabled={busy}
          onPress={() => void add()}
        />
      ) : (
        <ToolButton
          icon="widget"
          label="Add home-screen widget"
          disabled={busy}
          onPress={() => void add()}
        />
      )}
      <Sheet
        visible={Boolean(message)}
        title="Today widget"
        onClose={() => setMessage('')}
      >
        <Text style={common.subtitle}>{message}</Text>
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Tap a habit name for statistics, or its circle to cycle today&apos;s
          status. A plain circle means required; a purple corner diamond means
          optional. Category colours stay unchanged. Tasks use square
          checkboxes; an amber corner clock marks overdue tasks. Open a task to
          see its exact delay. Tap task text or a daily note to edit it in the
          keyboard-ready overlay above the launcher on Android 1.5.0+. The
          header&apos;s open button opens the displayed day in the app.
        </Text>
      </Sheet>
    </>
  );
}
