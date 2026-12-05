import { fireEvent, render, screen } from '@testing-library/react-native';
import { setStringAsync } from 'expo-clipboard';
import { StandaloneHarness } from '../AccountScreen';

jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn().mockResolvedValue(true) }));

it('copia agência e conta e confirma a ação', async () => {
  render(<StandaloneHarness />);
  fireEvent.press(await screen.findByRole('button', { name: 'Copiar agência e conta' }));
  expect(setStringAsync).toHaveBeenCalledWith('Agência: 0001 · Conta: 123456-7');
  expect(await screen.findByText('✓ Agência e conta copiadas.')).toBeOnTheScreen();
});
