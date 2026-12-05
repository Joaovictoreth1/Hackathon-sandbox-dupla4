import { createHttpClient, HttpProvider, LedgerContext, ValueVisibilityProvider } from '@dupla4/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { mockCardsService } from '../api/mockService';
import { CardsHomeEntry, StandaloneHarness } from './CardsScreen';

afterEach(() => {
  jest.restoreAllMocks();
});

async function renderCardWithStatus(status: string | undefined) {
  const [card] = await mockCardsService.getCards();
  jest.spyOn(mockCardsService, 'getCards').mockResolvedValue([
    { ...card, status: status as string | null },
  ]);
  const view = render(<StandaloneHarness />);
  await screen.findByText('Nome');
  return view;
}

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

it('respeita a privacidade global nos limites, nas faturas e nas suas movimentações', async () => {
  const tree = (visible: boolean) => (
    <ValueVisibilityProvider visible={visible}><StandaloneHarness /></ValueVisibilityProvider>
  );
  const view = render(tree(true));
  expect(await screen.findByText(/R\$\s*2\.500,00/)).toBeOnTheScreen();
  expect(await screen.findByText(/^-R\$\s*56,70$/)).toBeOnTheScreen();
  expect(screen.getByLabelText('Limite utilizado')).toBeOnTheScreen();

  view.rerender(tree(false));
  expect(screen.queryByText(/R\$\s*\d/)).toBeNull();
  expect(screen.queryByLabelText('Limite utilizado')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Fatura de Agosto' }));
  expect(screen.getByText('Mercado Exemplo')).toBeOnTheScreen();
  expect(screen.queryByText(/R\$\s*\d/)).toBeNull();

  view.rerender(tree(true));
  expect(screen.getByText(/^-R\$\s*150,00$/)).toBeOnTheScreen();
});

it('normaliza apenas um status ativo exato e usa o estilo lime', async () => {
  const view = await renderCardWithStatus('ATIVO');

  const badge = screen.getByTestId('card-status');
  expect(screen.getByText('Ativo')).toBeOnTheScreen();
  expect(StyleSheet.flatten(badge.props.style).backgroundColor).toBe('#D5FC65');
  expect(StyleSheet.flatten(screen.getByText('Ativo').props.style).color).toBe('#151A18');
  view.unmount();
});

it('preserva Inativo como status congelado, sem tratá-lo como ativo', async () => {
  const view = await renderCardWithStatus('Inativo');

  const badge = screen.getByTestId('card-status');
  expect(screen.getByText('Inativo')).toBeOnTheScreen();
  expect(screen.queryByText('Ativo')).toBeNull();
  expect(StyleSheet.flatten(badge.props.style).backgroundColor).toBe('#64748B');
  expect(StyleSheet.flatten(screen.getByText('Inativo').props.style).color).toBe('#FFFFFF');
  view.unmount();
});

it('não renderiza badge quando o status está ausente ou vazio', async () => {
  for (const status of [undefined, '']) {
    const view = await renderCardWithStatus(status);
    expect(screen.queryByTestId('card-status')).toBeNull();
    view.unmount();
  }
});
