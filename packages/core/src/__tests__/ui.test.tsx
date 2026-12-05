import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Platform, ScrollView, StyleSheet, Vibration, View } from 'react-native';
import { LedgerContext } from '../ledgerContext';
import { ListItem, Screen, ShortcutBar, ShortcutStrip, TransactionList } from '../ui';

it('routes every mobile shortcut to its working ledger flow', () => {
  const open = jest.fn();
  render(
    <LedgerContext.Provider value={{ snapshot: null, isDemo: true, open }}>
      <ShortcutBar />
    </LedgerContext.Provider>,
  );
  const labels = ['Pagar', 'PIX', 'Cartão Digital', 'Transferir', 'Investir', 'Minha Fatura', 'Gestão do Cartão', 'Ajuda'];
  labels.forEach((label) => fireEvent.press(screen.getByRole('button', { name: label })));
  expect(open.mock.calls.flat()).toEqual(['pay', 'pix', 'digital-card', 'transfer', 'invest', 'invoice', 'manage-card', 'help']);
});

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
  render(<ShortcutBar actions={{ 'manage-card': onPress }} />);

  const label = screen.getByText('Gestão do Cartão');
  expect(label).toHaveStyle({ alignSelf: 'stretch', textAlign: 'center' });
  expect(label).toHaveProp('numberOfLines', 2);
  fireEvent.press(screen.getByRole('button', { name: 'Gestão do Cartão' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('vibrates for both supported and unavailable shortcuts, explaining unavailable actions', () => {
  const android = jest.replaceProperty(Platform, 'OS', 'android');
  const vibrate = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const openInvoice = jest.fn();
  try {
    render(<ShortcutBar actions={{ invoice: openInvoice }} />);
    fireEvent.press(screen.getByRole('button', { name: 'PIX' }));
    expect(alert).toHaveBeenCalledWith('PIX', 'Esta opção estará disponível em breve.');
    fireEvent.press(screen.getByRole('button', { name: 'Minha Fatura' }));
    expect(openInvoice).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledTimes(1);
    expect(vibrate).toHaveBeenCalledTimes(2);
  } finally {
    android.restore();
    vibrate.mockRestore();
    alert.mockRestore();
  }
});

it('constrains transaction merchant names without wrapping amounts', () => {
  const merchant = 'Estabelecimento com nome muito longo para uma tela compacta';
  render(<TransactionList items={[{ id: '1', data: null, descricao: merchant, valor: 12450 }]} />);

  expect(screen.getByText(merchant)).toHaveProp('ellipsizeMode', 'tail');
  expect(screen.getByText(merchant)).toHaveProp('numberOfLines', 1);
  expect(screen.getByText(/12\.450,00/)).toHaveProp('numberOfLines', 1);
});
