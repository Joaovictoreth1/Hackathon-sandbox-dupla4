import { fireEvent, render, screen } from '@testing-library/react-native';
import { StandaloneHarness } from './CardsScreen';

it('exibe e permite selecionar as faturas anteriores no modo demonstração', async () => {
  render(<StandaloneHarness />);

  expect(await screen.findByText('Fatura de Agosto')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Outubro')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Novembro')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Fatura de Agosto' }));
  expect(screen.getByText('Selecionada · 2 lançamentos')).toBeOnTheScreen();
  expect(screen.getByText('Mercado Exemplo')).toBeOnTheScreen();
});
