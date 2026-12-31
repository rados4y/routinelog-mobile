import { StyleSheet } from 'react-native';

import { colors } from './colors';
export { colors } from './colors';
export const common = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  grow: { flex: 1 },
  title: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  heading: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  text: { color: colors.text, fontSize: 14, lineHeight: 20 },
  small: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  card: {
    backgroundColor: colors.panel,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 10,
  },
  section: { gap: 10 },
  field: {
    backgroundColor: colors.panelSecondary,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 44,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
