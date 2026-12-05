import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ListItem, Screen, ShortcutBar, ShortcutStrip } from '../ui';

it('allows scroll content to grow past the viewport and keeps taps when the keyboard is open', () => {
  render(<Screen scroll><View /></Screen>);

  const scroll = screen.UNSAFE_getByType(ScrollView);
  expect(scroll.props.keyboardShouldPersistTaps).toBe('handled');
  const contentStyle = StyleSheet.flatten(scroll.props.children.props.style);
  expect(contentStyle.flexGrow).toBe(1);
  expect(contentStyle.flex).toBeUndefined();
});

it('keeps long merchant names and amounts on one line', () => {
  const merchant = 'Estabelecimento com nome muito longo para uma tela compacta';
  const amount = 'R$ 12.450,00';
  render(<ListItem title={merchant} trailing={amount} />);

  expect(screen.getByText(merchant)).toHaveProp('numberOfLines', 1);
  expect(screen.getByText(merchant)).toHaveProp('ellipsizeMode', 'tail');
  expect(screen.getByText(amount)).toHaveProp('numberOfLines', 1);
  expect(screen.getByText(amount)).toHaveProp('adjustsFontSizeToFit', true);
});

it('gives shortcut labels the full tile width while retaining two lines', () => {
  render(<ShortcutStrip />);

  for (const label of ['Pagar', 'PIX', 'Transferir', 'Gestão do\nCartão']) {
    const text = screen.getByText(label);
    expect(text).toHaveStyle({ alignSelf: 'stretch', textAlign: 'center' });
    expect(text).toHaveProp('numberOfLines', 2);
  }
});

it('keeps Figma shortcuts readable and dispatches the selected shortcut', () => {
  const onPress = jest.fn();
  render(<ShortcutBar onPress={onPress} />);

  const label = screen.getByText('Gestão do Cartão');
  expect(label).toHaveStyle({ alignSelf: 'stretch', textAlign: 'center' });
  expect(label).toHaveProp('numberOfLines', 2);
  fireEvent.press(screen.getByRole('button', { name: 'Gestão do Cartão' }));
  expect(onPress).toHaveBeenCalledWith('manage-card');
});
