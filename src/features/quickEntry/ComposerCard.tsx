import { useEffect, useRef } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/Button';
import { colors, common } from '../../theme';
import { dateLabel, localDate } from '../../domain/dates';
import { maxTaskLength } from '../../domain/task';
import { maxNoteLength } from '../../domain/note';
import type { QuickEntry } from './model';
import { useComposerSession } from './useComposerSession';
import { ComposerFrame } from './ComposerFrame';
import { TaskTiming } from '../tasks/TaskTiming';

export function ComposerCard({
  entry,
  onClose,
  dim,
  closeRef,
}: {
  entry: QuickEntry;
  onClose(): void;
  dim?: boolean;
  closeRef?: { current: (() => void) | null };
}) {
  const session = useComposerSession(entry, onClose);
  useEffect(() => {
    if (closeRef) closeRef.current = session.close;
    return () => {
      if (closeRef) closeRef.current = null;
    };
  }, [closeRef, session.close]);
  const input = useRef<TextInput>(null);
  const note = entry.kind === 'note';
  const editingTask = entry.kind === 'task' && Boolean(entry.taskId);
  useEffect(() => {
    let attempts = 0;
    const focus = () => {
      input.current?.focus();
      if (++attempts >= 6 || input.current?.isFocused()) clearInterval(timer);
    };
    const timer = setInterval(focus, 150);
    const frame = requestAnimationFrame(focus);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <ComposerFrame onClose={session.close} dim={dim}>
      <View
        style={styles.card}
        accessibilityViewIsModal
        testID="quick-composer"
      >
        <View style={styles.grip} />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <View
            style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}
          >
            <TextInput
              ref={input}
              accessibilityLabel={
                note ? `Daily note for ${entry.date}` : 'Task description'
              }
              accessibilityHint={
                note
                  ? 'Enter adds a new line. Tap Save note to save.'
                  : 'Press Enter or Done to save this task.'
              }
              placeholder={note ? 'Write about your day…' : 'Task description'}
              placeholderTextColor={colors.muted}
              value={session.text}
              onChangeText={session.change}
              multiline={note}
              returnKeyType={note ? 'default' : 'done'}
              submitBehavior={note ? 'newline' : 'submit'}
              onSubmitEditing={
                note
                  ? undefined
                  : (event) => void session.submit(event.nativeEvent.text)
              }
              editable={!session.saving}
              maxLength={note ? maxNoteLength : maxTaskLength}
              textAlignVertical="top"
              style={[styles.input, note && { minHeight: 84 }]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close composer"
              onPress={session.close}
              disabled={session.saving}
              style={styles.iconButton}
            >
              <Icon name="close" size={19} />
            </Pressable>
          </View>
          {entry.kind === 'task' && entry.taskId && (
            <TaskTiming taskId={entry.taskId} date={entry.date} />
          )}
          {!!session.error && (
            <Text
              accessibilityRole="alert"
              style={[common.small, { color: colors.warning }]}
            >
              {session.error}
            </Text>
          )}
          {session.confirm === 'close' && (
            <View style={{ gap: 6 }}>
              <Text style={common.text}>
                {session.attempted
                  ? 'Keep the unsaved draft and close?'
                  : 'Discard this unsaved text?'}
              </Text>
              <View style={common.wrap}>
                <Button
                  compact
                  label="Keep editing"
                  onPress={session.cancelConfirm}
                />
                <Button
                  compact
                  label={
                    session.attempted
                      ? 'Keep draft and close'
                      : 'Discard changes'
                  }
                  onPress={
                    session.attempted
                      ? session.keepDraftAndClose
                      : session.discard
                  }
                />
              </View>
            </View>
          )}
          {session.confirm === 'clear' && (
            <View style={{ gap: 6 }}>
              <Text style={common.text}>
                Clear this day&apos;s note in the app and Notion?
              </Text>
              <View style={common.wrap}>
                <Button
                  compact
                  tone="danger"
                  label="Confirm clear note"
                  onPress={() => void session.submit(session.text, false, true)}
                />
                <Button
                  compact
                  label="Keep editing"
                  onPress={session.cancelConfirm}
                />
              </View>
            </View>
          )}
          {session.confirm === 'conflict' && (
            <View style={{ gap: 6 }}>
              <Text accessibilityRole="alert" style={common.text}>
                This {note ? 'note' : 'task'} changed while you were writing.
                Your text has been kept.
              </Text>
              <View style={common.wrap}>
                <Button
                  compact
                  label="Keep my text"
                  onPress={() => void session.submit(session.text, true)}
                />
                <Button
                  compact
                  label={note ? 'Use latest note' : 'Use latest task'}
                  onPress={session.useLatest}
                />
                <Button
                  compact
                  label="Keep editing"
                  onPress={session.cancelConfirm}
                />
              </View>
            </View>
          )}
          <View style={styles.footer}>
            <View style={styles.date}>
              <Icon name="calendar" size={17} />
              <Text style={common.small}>
                {entry.date === localDate()
                  ? 'Today'
                  : dateLabel(entry.date, { day: 'numeric', month: 'short' })}
              </Text>
            </View>
            <View style={{ flex: 1 }} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                note ? 'Save note' : editingTask ? 'Save task' : 'Add task'
              }
              accessibilityState={{
                disabled: session.saving || !session.canSubmit,
              }}
              disabled={session.saving || !session.canSubmit}
              onPress={() => void session.submit()}
              style={[
                styles.send,
                (session.saving || !session.canSubmit) && {
                  opacity: 0.4,
                },
              ]}
            >
              <Icon name="check" size={24} color={colors.text} />
            </Pressable>
          </View>
        </ScrollView>
        <ComposerBackHandler onBack={session.close} />
      </View>
    </ComposerFrame>
  );
}

function ComposerBackHandler({ onBack }: { onBack(): void }) {
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [onBack]);
  return null;
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.panel,
    borderRadius: 24,
    margin: 10,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  grip: {
    width: 30,
    height: 4,
    backgroundColor: '#686868',
    borderRadius: 4,
    alignSelf: 'center',
    marginTop: 9,
  },
  content: { padding: 14, gap: 10 },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 18,
    lineHeight: 25,
    minHeight: 48,
    maxHeight: 160,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 40,
    paddingHorizontal: 11,
    backgroundColor: colors.panelSecondary,
    borderRadius: 10,
  },
  send: {
    width: 48,
    height: 48,
    backgroundColor: colors.accent,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
