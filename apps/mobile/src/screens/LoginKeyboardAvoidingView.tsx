import { isRunningInExpoGo, requireNativeView } from 'expo';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import type { NativeSyntheticEvent, ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ImeInsetsView = Platform.OS === 'android' && Platform.Version >= 30 && !isRunningInExpoGo()
  ? requireNativeView<ViewProps & {
    onImeOverlapChange: (event: NativeSyntheticEvent<{ overlap: number }>) => void;
  }>('LoginKeyboardInsets')
  : null;

export function LoginKeyboardAvoidingView({ children }: { children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  const [overlap, setOverlap] = useState(0);

  if (!ImeInsetsView) {
    return (
      <KeyboardAvoidingView style={styles.fill} behavior="padding" keyboardVerticalOffset={Platform.OS === 'android' ? top : 0}>
        {children}
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.fill}>
      <View style={[styles.fill, { paddingBottom: overlap }]}>{children}</View>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <ImeInsetsView style={styles.fill} onImeOverlapChange={(event) => setOverlap(event.nativeEvent.overlap)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
