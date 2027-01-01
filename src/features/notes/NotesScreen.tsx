import { useState } from 'react';
import { Text, TextInput, View, StyleSheet, Pressable } from 'react-native';
import { HabitScreen, ToolButton } from '../../components/HabitScreen';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { useNow } from '../../utils/useNow';
import { Sheet } from '../../components/Sheet';
import { CalendarSheet } from '../../components/CalendarSheet';
import { EmptyState } from '../../components/Screen';
import { dateLabel, localDate } from '../../domain/dates';
import { useRoutines } from '../../store/useRoutines';
import { useNoteDrafts } from '../../store/useNoteDrafts';
import { colors, common } from '../../theme';
import { DailyNoteEditor } from './DailyNoteEditor';

export function NotesScreen() {
  const today = localDate(useNow());
  const saved = useRoutines((state) => state.notes);
  const drafts = useNoteDrafts((state) => state.drafts);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [calendar, setCalendar] = useState(false);
  const dates = new Set([
    ...saved.map((note) => note.date),
    ...Object.keys(drafts),
  ]);
  const notes = [...dates]
    .map((date) => ({
      date,
      content:
        drafts[date]?.content ??
        saved.find((note) => note.date === date)?.content ??
        '',
    }))
    .filter(
      (note) =>
        (note.content.trim() || drafts[note.date]) &&
        `${note.date} ${dateLabel(note.date)} ${note.content}`
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <HabitScreen
        title="Notes"
        dense
        addRoutine={false}
        tools={
          <>
            <ToolButton
              icon="calendar"
              label="Choose note date"
              onPress={() => setCalendar(true)}
            />
          </>
        }
        fixed={
          <TextInput
            accessibilityLabel="Search daily notes"
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes or dates…"
            placeholderTextColor={colors.muted}
            style={styles.search}
          />
        }
      >
        {!notes.length ? (
          <EmptyState
            icon="✎"
            title={search ? 'No matching notes' : 'Your daily notes'}
            description={
              search
                ? 'Try another word or date.'
                : 'Write below your routines on Today, or tap + to add a note.'
            }
          />
        ) : (
          <View style={styles.list}>
            {notes.map((note) => (
              <Pressable
                key={note.date}
                testID={`note-entry-${note.date}`}
                style={styles.card}
                accessibilityRole="button"
                accessibilityLabel={`Edit note for ${note.date}`}
                onPress={() => setEditing(note.date)}
              >
                <View style={[common.spread, { gap: 8 }]}>
                  <Text
                    accessibilityRole="header"
                    style={[common.heading, { flex: 1 }]}
                  >
                    {dateLabel(note.date, {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      ...(note.date.slice(0, 4) !== today.slice(0, 4)
                        ? { year: 'numeric' as const }
                        : {}),
                    })}
                  </Text>
                  <Icon name="edit" size={16} />
                </View>
                <Text numberOfLines={2} style={styles.preview}>
                  {note.content || 'Empty note · changes not yet saved'}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        <View style={{ alignSelf: 'flex-start' }}>
          <Button
            compact
            tone="primary"
            icon="plus"
            label="Write today's note"
            onPress={() => setEditing(today)}
          />
        </View>
      </HabitScreen>
      {editing && (
        <Sheet
          visible
          title={dateLabel(editing, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
          onClose={() => setEditing(null)}
        >
          <DailyNoteEditor date={editing} />
        </Sheet>
      )}
      {calendar && (
        <CalendarSheet
          visible
          selected={localDate()}
          onClose={() => setCalendar(false)}
          onSelect={(date) => {
            setCalendar(false);
            setEditing(date);
          }}
        />
      )}
    </>
  );
}
const styles = StyleSheet.create({
  search: {
    marginHorizontal: 12,
    marginVertical: 8,
    padding: 12,
    color: colors.text,
    backgroundColor: colors.panelSecondary,
    borderRadius: 12,
    fontSize: 14,
  },
  list: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    overflow: 'hidden',
  },
  card: {
    minHeight: 60,
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderBottomWidth: 1,
    padding: 10,
    gap: 4,
  },
  preview: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
});
