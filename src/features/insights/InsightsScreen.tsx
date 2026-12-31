import { View, Text, StyleSheet } from 'react-native';
import { HabitScreen } from '../../components/HabitScreen';
import { Disclosure } from '../../components/Disclosure';
import { dateLabel } from '../../domain/dates';
import { getStats } from '../../domain/insights';
import { useRoutines } from '../../store/useRoutines';
import { colors, common } from '../../theme';
import { useNow } from '../../utils/useNow';

export function InsightsScreen() {
  const routines = useRoutines((s) => s.routines);
  const logs = useRoutines((s) => s.logs);
  const stats = getStats(routines, logs, useNow());
  const max = Math.max(1, ...stats.activity.map((day) => day.done));
  return (
    <HabitScreen
      title="Insights"
      subtitle="Your last 7 days"
      addRoutine={false}
    >
      <View style={styles.metrics}>
        {[
          { label: 'Done', value: stats.done, color: colors.success },
          { label: 'Skipped', value: stats.skipped, color: colors.warning },
          { label: 'Not done', value: stats.missed, color: colors.danger },
          {
            label: 'Consistency',
            value: `${stats.regularity}%`,
            color: colors.text,
          },
        ].map((metric) => (
          <View key={metric.label} style={styles.metric}>
            <Text style={[styles.number, { color: metric.color }]}>
              {metric.value}
            </Text>
            <Text style={styles.metricLabel}>{metric.label}</Text>
          </View>
        ))}
      </View>
      <View style={common.card}>
        <Text style={common.heading}>Activity</Text>
        <Text style={common.small}>Routines completed each day</Text>
        <View style={styles.chart}>
          {stats.activity.map((day) => (
            <View
              key={day.date}
              style={styles.column}
              accessible
              accessibilityLabel={`${dateLabel(day.date)}: ${day.done} completed`}
            >
              <Text style={styles.count}>{day.done}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max(3, (day.done / max) * 100) },
                  ]}
                />
              </View>
              <Text style={styles.day}>
                {dateLabel(day.date, { weekday: 'short' }).replace('.', '')}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <Disclosure title="How consistency works">
        <Text style={common.small}>
          Consistency = done / (done + skipped + missed + pending fixed
          deadlines today). Flexible weekly targets are evaluated after the week
          ends. Activity uses the date assigned to each entry.
        </Text>
      </Disclosure>
    </HabitScreen>
  );
}
const styles = StyleSheet.create({
  period: {
    color: colors.accentLight,
    backgroundColor: '#241d3c',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 12,
    fontWeight: '600',
  },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 9,
  },
  number: { fontSize: 25, fontWeight: '800' },
  metricLabel: { fontSize: 10, color: colors.muted },
  chart: { flexDirection: 'row', gap: 10, paddingTop: 20 },
  column: { flex: 1, alignItems: 'center', gap: 10 },
  barTrack: {
    height: 100,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    backgroundColor: colors.accent,
    borderRadius: 7,
    width: '75%',
    maxWidth: 34,
  },
  count: { color: colors.text, fontSize: 12, fontWeight: '600' },
  day: { color: colors.muted, fontSize: 11 },
});
