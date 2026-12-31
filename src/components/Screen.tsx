import type { ReactNode } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, common } from '../theme';
import { KeyboardAwareScrollView } from './KeyboardAwareScrollView';

export function Screen({
  children,
  title,
  subtitle,
  action,
  compact = true,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          compact && styles.compactContent,
        ]}
      >
        <View style={common.spread}>
          {action}
          <View style={common.grow}>
            <Text
              accessibilityRole="header"
              style={[common.title, compact && styles.compactTitle]}
            >
              {title}
            </Text>
            {subtitle && (
              <Text
                style={[
                  common.subtitle,
                  styles.subtitle,
                  compact && styles.compactSubtitle,
                ]}
              >
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        {children}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
export function EmptyState({
  icon = '✦',
  title,
  description,
}: {
  icon?: string;
  title: string;
  description: string;
}) {
  return (
    <View style={[common.card, styles.empty]}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={common.heading}>{title}</Text>
      <Text style={[common.subtitle, styles.center]}>{description}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 12,
    paddingBottom: 110,
    gap: 12,
    width: '100%',
    maxWidth: 660,
    alignSelf: 'center',
  },
  subtitle: { marginTop: 6 },
  compactContent: { padding: 12, paddingTop: 10, paddingBottom: 24, gap: 12 },
  compactTitle: { fontSize: 21, letterSpacing: -0.7 },
  compactSubtitle: { fontSize: 12, lineHeight: 18, marginTop: 2 },
  empty: { alignItems: 'center', paddingVertical: 16 },
  emptyIcon: { fontSize: 24, color: colors.accentLight },
  center: { textAlign: 'center' },
});
