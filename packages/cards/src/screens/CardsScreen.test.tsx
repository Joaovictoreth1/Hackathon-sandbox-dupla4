import { render, screen } from '@testing-library/react-native';
import { StandaloneHarness } from './CardsScreen';

it('exibe os três meses das faturas anteriores no modo demonstração', async () => {
  render(<StandaloneHarness />);

  expect(await screen.findByText('Fatura de Agosto')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Outubro')).toBeOnTheScreen();
  expect(screen.getByText('Fatura de Novembro')).toBeOnTheScreen();
});
