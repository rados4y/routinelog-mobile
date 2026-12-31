import { useRef } from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { useRevealInput } from './KeyboardAwareScrollView';

/** Keep form fields visible inside a Screen or Sheet when the IME opens. */
export function FormInput(props: TextInputProps) {
  const ref = useRef<TextInput>(null);
  const reveal = useRevealInput();
  return (
    <TextInput
      {...props}
      ref={ref}
      onFocus={(event) => {
        props.onFocus?.(event);
        reveal(ref.current);
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        reveal(null, ref.current);
      }}
      onSelectionChange={(event) => {
        props.onSelectionChange?.(event);
        if (ref.current?.isFocused()) reveal(ref.current);
      }}
      onContentSizeChange={(event) => {
        props.onContentSizeChange?.(event);
        if (ref.current?.isFocused()) reveal(ref.current);
      }}
    />
  );
}
