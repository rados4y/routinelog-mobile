import { ScrollView, Pressable, Text, StyleSheet, View } from 'react-native';
import {
  addDays,
  calendarDate,
  dateLabel,
  daysBetween,
  weekday,
} from '../../domain/dates';
import { colors } from '../../theme';
import { DayMarkers, dayMarkerHint } from '../../components/DayMarkers';

export function DateSelector({
  today,
  selected,
  noteDates,
  missedTaskDates,
  doneTaskDates,
  onSelect,
}: {
  today: string;
  selected: string;
  noteDates: ReadonlySet<string>;
  missedTaskDates: ReadonlySet<string>;
  doneTaskDates: ReadonlySet<string>;
  onSelect(date: string): void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {Array.from({ length: 7 }, (_, index) =>
        addDays(
          Math.abs(daysBetween(today, selected)) > 3 ? selected : today,
          index - 3,
        ),
      ).map((date) => (
        <Pressable
          key={date}
          accessibilityRole="button"
          accessibilityLabel={dateLabel(date)}
          accessibilityHint={dayMarkerHint(
            noteDates.has(date),
            missedTaskDates.has(date),
            doneTaskDates.has(date),
          )}
          accessibilityState={{ selected: date === selected }}
          onPress={() => onSelect(date)}
          style={[styles.day, date === selected && styles.selected]}
        >
          <Text style={[styles.weekday, date === selected && styles.light]}>
            {
              ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][
                weekday(date) - 1
              ]
            }
          </Text>
          <Text style={[styles.number, date === selected && styles.light]}>
            {calendarDate(date).getDate()}
          </Text>
          <View
            style={[
              styles.dot,
              {
                backgroundColor:
                  date === today ? colors.accentLight : 'transparent',
              },
            ]}
          />
          <DayMarkers
            date={date}
            prefix="strip"
            note={noteDates.has(date)}
            missed={missedTaskDates.has(date)}
            done={doneTaskDates.has(date)}
          />
        </Pressable>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  row: { flexGrow: 1, justifyContent: 'space-between', gap: 4 },
  day: {
    minWidth: 44,
    flex: 1,
    minHeight: 62,
    paddingVertical: 5,
    alignItems: 'center',
    gap: 2,
    borderRadius: 12,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  weekday: {
    color: colors.muted,
    fontSize: 10,
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  number: { color: colors.text, fontSize: 18, fontWeight: '700' },
  light: { color: colors.text },
  dot: { width: 3, height: 3, borderRadius: 2 },
  note: { position: 'absolute', right: 3, bottom: 3 },
});
