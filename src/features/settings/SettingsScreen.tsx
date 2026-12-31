import { Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { WidgetButton } from '../../widgets/WidgetButton';
import { Disclosure } from '../../components/Disclosure';
import { Icon, type IconName } from '../../components/Icon';
import { common } from '../../theme';
export function SettingsScreen() {
  return (
    <Screen
      title="Settings"
      compact
      subtitle="RoutineLog tools and configuration"
      action={
        <Button
          label="Back"
          compact
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace('/')
          }
        />
      }
    >
      <View style={common.card}>
        <SettingsLink
          title="Notion sync"
          subtitle="Connection, sync status and conflicts"
          icon="chain"
          onPress={() => router.push('/notion')}
        />
        <Disclosure title="Home-screen widget">
          <Text style={common.small}>
            Long-press your Android home screen to add or resize RoutineLog.
            Small widgets have Routines, Tasks and Daily note tabs; larger
            widgets stack all sections. Status icons work directly; + opens the
            quick composer.
          </Text>
          <WidgetButton full />
        </Disclosure>
      </View>
      <View style={common.card}>
        <SettingsLink
          title="Request changes"
          subtitle="Choose a screen and prepare changes to paste into ChatGPT."
          icon="edit"
          onPress={() => router.push('/request-changes')}
        />
      </View>
      <Text style={common.small}>
        RoutineLog {Constants.expoConfig?.version ?? ''}{' '}
      </Text>
    </Screen>
  );
}

function SettingsLink({
  title,
  subtitle,
  icon,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress(): void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={[common.row, { minHeight: 52 }]}
    >
      <Icon name={icon} />
      <View style={common.grow}>
        <Text style={common.text}>{title}</Text>
        <Text style={common.small}>{subtitle}</Text>
      </View>
      <Icon name="arrowRight" size={18} />
    </Pressable>
  );
}
