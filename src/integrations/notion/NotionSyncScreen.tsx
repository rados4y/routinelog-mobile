import { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Button } from '../../components/Button';
import { Disclosure } from '../../components/Disclosure';
import { Screen } from '../../components/Screen';
import { colors, common } from '../../theme';
import { supportsNotionConnection } from './credentials';
import { notionPageUrl, useNotion } from './useNotion';

export function NotionSyncScreen() {
  const [token, setToken] = useState('');
  const state = useNotion();
  const connect = async () => {
    if (await state.connect(token)) {
      setToken('');
      await state.sync();
    }
  };
  return (
    <Screen
      title="Notion"
      subtitle="Routines, daily tasks, monthly results and notes"
      action={<Button label="Back" compact onPress={() => router.back()} />}
    >
      <View style={common.card}>
        <Text style={common.small}>
          Sync errors keep your existing local records.
        </Text>
        <Text style={common.heading}>
          {state.connected ? 'Connected to Notion' : 'Connect your account'}
        </Text>
        {!supportsNotionConnection && (
          <Text style={common.subtitle}>
            Connect using the Android app or Expo Go. The browser preview does
            not store tokens.
          </Text>
        )}
        {state.connected ? (
          <>
            <Text style={common.subtitle}>
              {state.lastSuccess
                ? `Last synced: ${new Date(state.lastSuccess).toLocaleString('en-GB')}`
                : 'The first sync has not completed yet.'}
            </Text>
            <Button
              label="Sync now"
              tone="primary"
              disabled={state.busy}
              onPress={() => void state.sync()}
            />
          </>
        ) : (
          <>
            <Text style={common.subtitle}>
              Create a personal token with Notion API access for the account
              that owns RoutineLog. Paste it only here. It is saved in your
              phone’s secure storage.
            </Text>
            <Button
              label="Create a Notion token"
              onPress={() =>
                void Linking.openURL('https://www.notion.so/developers/tokens')
              }
            />
            {supportsNotionConnection && (
              <>
                <Text style={common.label}>Personal Notion token</Text>
                <TextInput
                  accessibilityLabel="Personal Notion token"
                  style={common.field}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={token}
                  onChangeText={setToken}
                  placeholder="Paste token"
                  placeholderTextColor={colors.muted}
                />
                <Button
                  label="Connect and sync"
                  tone="primary"
                  disabled={state.busy || token.trim().length < 10}
                  onPress={() => void connect()}
                />
              </>
            )}
          </>
        )}
        {state.busy && (
          <View style={common.row}>
            <ActivityIndicator color={colors.accent} />
            <Text style={common.small}>
              Syncing… You can return to your routines.
            </Text>
          </View>
        )}
        {!!state.error && (
          <Text
            accessibilityRole="alert"
            style={[common.text, { color: colors.warning }]}
          >
            {state.error}
          </Text>
        )}
        {state.conflict && (
          <>
            <Text style={common.subtitle}>
              Choose which conflicting changes to keep. Other changes will be
              merged.
            </Text>
            <Button
              label="Keep app version"
              disabled={state.busy}
              onPress={() => void state.sync('app')}
            />
            <Button
              label="Keep Notion version"
              disabled={state.busy}
              onPress={() => void state.sync('notion')}
            />
          </>
        )}
      </View>
      <Button
        label="Open RoutineLog in Notion"
        onPress={() => void Linking.openURL(notionPageUrl)}
      />
      <Disclosure title="What syncs">
        <Text style={common.heading}>Routines, tasks + monthly tables</Text>
        <Text style={common.subtitle}>
          Manage definitions in the Routines database: one row per routine, with
          frequency, start/end dates and description. Edit here or in the app;
          changes sync both ways.
        </Text>
        <Text style={common.subtitle}>
          The Tasks database holds one-off tasks: Description, Date and Done.
          Add or edit tasks here or in the app. Archived removes a task from the
          app; tasks never carry over to another day.
        </Text>
        <Text style={common.subtitle}>
          The Notes text column holds one daily note per row. Notes sync both
          ways, including cleared text. Keep this column as Text; renaming it is
          supported. Conflicting edits ask which version to keep.
        </Text>
      </Disclosure>
      <Disclosure title="How sync works">
        <Text style={common.subtitle}>
          Sync runs when you open the app, after saved changes, and every minute
          while the app is open. Offline changes stay on your device. Sync does
          not run in the system background.
        </Text>
        <Text style={common.subtitle}>
          Monthly tables have days as rows and generated routine columns. New
          routines appear in the current month when their date range overlaps
          it. Column names follow the master list; adding a monthly column does
          not create a routine. Frequency supports Daily, Selected days, Times
          per selected days and Every X days.
        </Text>
        <Text style={common.subtitle}>
          Select columns support all statuses; clearing a cell undoes its
          status. Checkbox columns support done and unchecked. Other statuses
          remain in the app.
        </Text>
        <Text style={common.subtitle}>
          Previous months keep their columns and still sync results and notes.
          Removing a monthly column never deletes a routine; applicable columns
          are restored. Use Archived in Routines to retire a routine while
          keeping its history. Active pauses or resumes it. Keep Routine ID
          unchanged.
        </Text>
        <Text style={common.small}>
          Existing data migrates automatically on first sync. Notion can restore
          routine definitions, date ranges, statuses and daily notes. Exact
          completion times, log values and historical schedule versions remain
          local. Routine completion syncs directly.
        </Text>
      </Disclosure>
      {state.connected && (
        <Disclosure title="Manage connection">
          {' '}
          <Button
            label="Disconnect Notion"
            disabled={state.busy}
            onPress={() => void state.disconnect()}
          />
        </Disclosure>
      )}
    </Screen>
  );
}
