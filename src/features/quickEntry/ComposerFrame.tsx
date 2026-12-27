import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardTop } from '../../components/KeyboardAwareScrollView';

export function ComposerFrame({
  children,
  onClose,
  dim = false,
}: {
  children: ReactNode;
  onClose(): void;
  dim?: boolean;
}) {
  const root = useRef<View>(null);
  const top = useKeyboardTop();
  const insets = useSafeAreaInsets();
  const [overlap, setOverlap] = useState(0);
  const measure = useCallback(() => {
    root.current?.measureInWindow((_x, y, _w, height) => {
      setOverlap(top === undefined ? 0 : Math.max(0, y + height - top));
    });
  }, [top]);
  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [measure]);
  return (
    <View
      ref={root}
      onLayout={measure}
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingBottom: overlap + (top === undefined ? insets.bottom : 0),
          backgroundColor: dim ? '#00000066' : 'transparent',
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close composer backdrop"
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
});
