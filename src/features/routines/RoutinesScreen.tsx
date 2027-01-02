import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { router } from 'expo-router';
import { HabitScreen, ToolButton } from '../../components/HabitScreen';
import { EmptyState } from '../../components/Screen';
import { CalendarSheet } from '../../components/CalendarSheet';
import type { Routine } from '../../domain/models';
import { localDate } from '../../domain/dates';
import { useRoutines } from '../../store/useRoutines';
import { colors, common } from '../../theme';
import { useNow } from '../../utils/useNow';
import { useRoutineFilter } from './useRoutineFilter';
import { RoutineCard } from './RoutineCard';
import { RoutineInsights } from './RoutineInsights';

export function RoutinesScreen() {
  const today = localDate(useNow());
  const filter = useRoutineFilter(true);
  const [inactiveOnly, setInactiveOnly] = useState(false);
  const routines = useRoutines((state) => state.routines)
    .filter(
      (routine) =>
        !routine.deletedAt &&
        (!inactiveOnly || !routine.active) &&
        filter.matches(routine),
    )
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a.createdAt.localeCompare(b.createdAt),
    );
  const logs = useRoutines((state) => state.logs);
  const [calendar, setCalendar] = useState<{
    routine: Routine;
    date: string;
  } | null>(null);
  const [insights, setInsights] = useState<Routine | null>(null);
  return (
    <>
      <HabitScreen
        title="Routines"
        dense
        addRoutine={false}
        tools={
          <>
            <ToolButton
              icon="filter"
              label="Filter routines"
              selected={filter.filters || filter.activeFilter}
              onPress={filter.toggleFilters}
            />
            <ToolButton
              icon="archive"
              label="Show paused routines"
              selected={inactiveOnly}
              onPress={() => setInactiveOnly(!inactiveOnly)}
            />
          </>
        }
        fixed={filter.panel}
      >
        {inactiveOnly && <Text style={common.subtitle}>Paused routines</Text>}
        {routines.length ? (
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 14,
              overflow: 'hidden',
            }}
          >
            {routines.map((routine, index) => (
              <RoutineCard
                key={routine.id}
                routine={routine}
                showDivider={index < routines.length - 1}
                logs={logs}
                today={today}
                onCalendar={(date) => setCalendar({ routine, date })}
                onInsights={() => setInsights(routine)}
                onEdit={() =>
                  router.push({
                    pathname: '/routine-editor',
                    params: { id: routine.id },
                  })
                }
              />
            ))}
          </View>
        ) : (
          <EmptyState
            title="No routines"
            description="Change filters or tap + to add a routine."
          />
        )}
        <View style={{ alignSelf: 'flex-start' }}>
          <Button
            compact
            tone="primary"
            icon="plus"
            label="Add routine"
            onPress={() => router.push('/routine-editor')}
          />
        </View>
      </HabitScreen>
      {calendar && (
        <CalendarSheet
          visible
          routine={calendar.routine}
          selected={calendar.date}
          onClose={() => setCalendar(null)}
        />
      )}
      {insights && (
        <RoutineInsights
          routine={insights}
          logs={logs}
          onClose={() => setInsights(null)}
        />
      )}
    </>
  );
}
