import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { mockCardsService } from '../api/mockService';
import { StandaloneHarness } from './CardsScreen';

afterEach(() => {
  jest.restoreAllMocks();
});

async function renderCardWithStatus(status: string | undefined) {
  const [card] = await mockCardsService.getCards();
  jest.spyOn(mockCardsService, 'getCards').mockResolvedValue([
    { ...card, status: status as string | null },
  ]);
  render(<StandaloneHarness />);
  await screen.findByText('Nome');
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

it('normaliza apenas um status ativo exato e usa o estilo lime', async () => {
  await renderCardWithStatus('ATIVO');

  const badge = screen.getByTestId('card-status');
  expect(screen.getByText('Ativo')).toBeOnTheScreen();
  expect(StyleSheet.flatten(badge.props.style).backgroundColor).toBe('#D5FC65');
  expect(StyleSheet.flatten(screen.getByText('Ativo').props.style).color).toBe('#151A18');
});

it('preserva Inativo como status congelado, sem tratá-lo como ativo', async () => {
  await renderCardWithStatus('Inativo');

  const badge = screen.getByTestId('card-status');
  expect(screen.getByText('Inativo')).toBeOnTheScreen();
  expect(screen.queryByText('Ativo')).toBeNull();
  expect(StyleSheet.flatten(badge.props.style).backgroundColor).toBe('#64748B');
  expect(StyleSheet.flatten(screen.getByText('Inativo').props.style).color).toBe('#FFFFFF');
});

it('não renderiza badge quando o status está ausente ou vazio', async () => {
  for (const status of [undefined, '']) {
    await renderCardWithStatus(status);
    expect(screen.queryByTestId('card-status')).toBeNull();
  }
});
