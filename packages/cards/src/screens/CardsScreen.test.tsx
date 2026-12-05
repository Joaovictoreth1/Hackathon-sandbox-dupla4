import { createHttpClient, HttpProvider, LedgerContext, ValueVisibilityProvider } from '@dupla4/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { CardsHomeEntry, StandaloneHarness } from './CardsScreen';

it('exibe e permite selecionar as faturas anteriores no modo demonstração', async () => {
  render(<StandaloneHarness />);

  expect(await screen.findByText('Fatura de Agosto')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Outubro')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Novembro')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Fatura de Agosto' }));
  expect(screen.getByText('Selecionada · 2 lançamentos')).toBeOnTheScreen();
  expect(screen.getByText('Mercado Exemplo')).toBeOnTheScreen();
});

it('oculta a fatura simulada junto com os demais valores na Home', async () => {
  const http = createHttpClient({ baseUrl: 'https://api.example.test' });
  jest.spyOn(http, 'get')
    .mockResolvedValueOnce([{ id: '1', bin: '123456' }])
    .mockResolvedValueOnce({ faturaAtual: { gastos: [{ valor: 25 }] }, limiteDisponivel: 100 })
    .mockResolvedValueOnce([]);
  const ledger = { isDemo: false, open: jest.fn(), snapshot: {
    balance: 100, invested: 0, due: 32199, card: { number: '0000', blocked: 0 },
    keys: [], favorites: [], receipts: [], movements: [],
  } };
  const tree = (visible: boolean) => (
    <HttpProvider client={http}>
      <LedgerContext.Provider value={ledger}>
        <ValueVisibilityProvider visible={visible}><CardsHomeEntry onPress={jest.fn()} /></ValueVisibilityProvider>
      </LedgerContext.Provider>
    </HttpProvider>
  );
  const view = render(tree(true));
  expect(await screen.findByText('R$321,99')).toBeOnTheScreen();
  view.rerender(tree(false));
  expect(screen.queryByText('R$321,99')).toBeNull();
  expect(screen.getAllByText('R$ ••••')).toHaveLength(3);
});
