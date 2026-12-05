import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform, StyleSheet, Text, View as MockView } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

jest.mock('expo', () => ({
  isRunningInExpoGo: () => false,
  requireNativeView: () => function MockImeInsetsView(props: object) {
    return <MockView {...props} testID="ime-insets" />;
  },
}));

it('updates the form padding when the IME docks, changes height, or stops overlapping', () => {
  const platform = jest.replaceProperty(Platform, 'OS', 'android');
  const version = jest.spyOn(Platform, 'Version', 'get').mockReturnValue(36);
  try {
    const { LoginKeyboardAvoidingView } = jest.requireActual<typeof import('../LoginKeyboardAvoidingView')>('../LoginKeyboardAvoidingView');
    render(
      <SafeAreaProvider initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 800 },
        insets: { top: 24, right: 0, bottom: 24, left: 0 },
      }}>
        <LoginKeyboardAvoidingView><Text>Formulário</Text></LoginKeyboardAvoidingView>
      </SafeAreaProvider>,
    );

    const padding = () => StyleSheet.flatten(
      screen.UNSAFE_getAllByType(MockView).find((view) => view.props.children?.type === Text)?.props.style,
    )?.paddingBottom;
    expect(padding()).toBe(0);
    fireEvent(screen.getByTestId('ime-insets'), 'imeOverlapChange', { nativeEvent: { overlap: 290 } });
    expect(padding()).toBe(290);
    fireEvent(screen.getByTestId('ime-insets'), 'imeOverlapChange', { nativeEvent: { overlap: 245 } });
    expect(padding()).toBe(245);
    fireEvent(screen.getByTestId('ime-insets'), 'imeOverlapChange', { nativeEvent: { overlap: 0 } });
    expect(padding()).toBe(0);
  } finally {
    version.mockRestore();
    platform.restore();
  }
});
