import { useRef } from 'react';
import { Modal } from 'react-native';
import { useQuickEntry } from './store';
import { ComposerCard } from './ComposerCard';

// Expo Go/web fallback: the same composer over the app, not over the launcher.
export function QuickComposerHost() {
  const request = useQuickEntry((state) => state.request);
  const close = useQuickEntry((state) => state.close);
  const closeRef = useRef<(() => void) | null>(null);
  return request ? (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={() => closeRef.current?.()}
    >
      <ComposerCard
        key={request.id}
        entry={request}
        onClose={close}
        closeRef={closeRef}
        dim
      />
    </Modal>
  ) : null;
}
