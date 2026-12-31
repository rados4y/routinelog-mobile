import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors, common } from '../theme';
import { Icon } from './Icon';

export function Disclosure({
  title,
  children,
  initialOpen = false,
}: {
  title: string;
  children: ReactNode;
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <View style={{ borderTopWidth: 1, borderColor: colors.border }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        style={[common.spread, { minHeight: 44, paddingVertical: 6 }]}
      >
        <Text style={[common.text, common.grow]}>{title}</Text>
        <Icon name={open ? 'chevronDown' : 'arrowRight'} size={18} />
      </Pressable>
      {open && <View style={{ gap: 10, paddingBottom: 12 }}>{children}</View>}
    </View>
  );
}
