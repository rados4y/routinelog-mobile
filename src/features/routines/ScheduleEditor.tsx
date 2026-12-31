import { FormInput } from '../../components/FormInput';
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { scheduleSchema, type Schedule } from '../../domain/models';
import { localDate } from '../../domain/dates';
import { scheduleLabel } from '../../domain/schedule';
import { simplifySchedule, targetDays } from '../../domain/schedule/simplify';
import { colors, common } from '../../theme';
import { Sheet } from '../../components/Sheet';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/Button';

const options = [
  { key: 'daily', label: 'Daily', hint: 'Must every day.' },
  {
    key: 'weekdays',
    label: 'Selected days',
    hint: 'Must on each selected weekday.',
  },
  {
    key: 'weeklyTarget',
    label: 'Times per selected days',
    hint: 'Should on selected days. Must when the remaining days are needed to meet the weekly goal. Weeks run Monday–Sunday.',
  },
  {
    key: 'interval',
    label: 'Every X days',
    hint: 'Hidden after completion. Becomes Must when X calendar days have passed, and stays Must until completed again. Skipping does not reset the interval.',
  },
] as const;
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text style={common.text}>{label}</Text>
    </Pressable>
  );
}
export function ScheduleEditor({
  schedule,
  onChange,
}: {
  schedule: Schedule;
  onChange(value: Schedule): void;
}) {
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(schedule);
  const valid = scheduleSchema.safeParse(draft);
  const supported = options.some((option) => option.key === draft.kind);
  const canConfirm = valid.success && supported;
  const select = (kind: (typeof options)[number]['key']) => {
    if (kind === draft.kind) return;
    switch (kind) {
      case 'daily':
        setDraft({ kind });
        break;
      case 'weekdays':
        setDraft({ kind, days: [1, 2, 3, 4, 5] });
        break;
      case 'weeklyTarget':
        setDraft({ kind, days: [6, 7], count: 1 });
        break;
      case 'interval':
        setDraft({
          kind,
          every: 15,
          anchor: localDate(),
          afterCompletion: true,
        });
        break;
    }
  };
  return (
    <>
      <View>
        <Text style={common.label}>Frequency</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Set frequency"
          onPress={() => {
            setDraft(simplifySchedule(schedule));
            setVisible(true);
          }}
          style={[common.field, common.spread]}
        >
          <Text style={[common.text, common.grow]}>
            {scheduleLabel(schedule)}
          </Text>
          <Icon name="arrowRight" />
        </Pressable>
      </View>
      <Sheet
        visible={visible}
        fullScreen
        title="How often do you want to do it?"
        onClose={() => setVisible(false)}
        footer={
          <View style={common.row}>
            <View style={common.grow}>
              <Button
                label="Cancel frequency"
                onPress={() => setVisible(false)}
              />
            </View>
            <View style={common.grow}>
              <Button
                label="Confirm frequency"
                tone="primary"
                disabled={!canConfirm}
                onPress={() => {
                  if (canConfirm && valid.success) {
                    onChange(valid.data);
                    setVisible(false);
                  }
                }}
              />
            </View>
          </View>
        }
      >
        {options.map((option) => (
          <View key={option.key} style={{ gap: 8 }}>
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: draft.kind === option.key }}
              aria-checked={draft.kind === option.key}
              onPress={() => select(option.key)}
              style={styles.option}
            >
              <Icon
                name={draft.kind === option.key ? 'checkCircle' : 'circle'}
                color={draft.kind === option.key ? colors.accent : colors.muted}
              />
              <Text style={common.text}>{option.label}</Text>
            </Pressable>
            {draft.kind === option.key && (
              <View style={{ gap: 12, paddingBottom: 16 }}>
                <Text style={common.small}>{option.hint}</Text>
                {(draft.kind === 'weekdays' ||
                  draft.kind === 'weeklyTarget') && (
                  <View style={common.wrap}>
                    {weekdays.map((label, index) => {
                      const days =
                        draft.kind === 'weeklyTarget'
                          ? targetDays(draft)
                          : draft.days;
                      return (
                        <Chip
                          key={label}
                          label={label}
                          selected={days.includes(index + 1)}
                          onPress={() => {
                            const next = days.includes(index + 1)
                              ? days.filter((day) => day !== index + 1)
                              : [...days, index + 1].sort((a, b) => a - b);
                            if (draft.kind === 'weekdays')
                              setDraft({ kind: 'weekdays', days: next });
                            else if (draft.kind === 'weeklyTarget')
                              setDraft({
                                ...draft,
                                days: next,
                                count: Math.min(
                                  draft.count,
                                  Math.max(1, next.length),
                                ),
                              });
                          }}
                        />
                      );
                    })}
                  </View>
                )}
                {draft.kind === 'weeklyTarget' && (
                  <>
                    <Text style={common.label}>Number of completions</Text>
                    <FormInput
                      accessibilityLabel="Number of completions"
                      keyboardType="number-pad"
                      value={draft.count ? String(draft.count) : ''}
                      onChangeText={(value) =>
                        setDraft({ ...draft, count: Number(value) })
                      }
                      style={common.field}
                    />
                    <Text style={common.small}>
                      One completion per day. Target cannot exceed the number of
                      selected days.
                    </Text>
                  </>
                )}
                {draft.kind === 'interval' && (
                  <>
                    <Text style={common.label}>Interval in days</Text>
                    <FormInput
                      accessibilityLabel="Interval in days"
                      keyboardType="number-pad"
                      value={draft.every ? String(draft.every) : ''}
                      onChangeText={(value) =>
                        setDraft({ ...draft, every: Number(value) })
                      }
                      style={common.field}
                    />
                    <Text style={common.small}>
                      Choose a whole number from 1 to 3650. The start date is
                      the first due date; after that, each completion starts a
                      new interval.
                    </Text>
                  </>
                )}
              </View>
            )}
          </View>
        ))}
        {!canConfirm && (
          <Text accessibilityRole="alert" style={{ color: colors.warning }}>
            Select at least one weekday and a valid whole-number target.
          </Text>
        )}
      </Sheet>
    </>
  );
}
const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
