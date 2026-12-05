import { LedgerContext } from '@dupla4/core';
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

it('oculta saldo e lançamentos simulados e bancários com o mesmo botão', async () => {
  render(
    <LedgerContext.Provider value={{ isDemo: false, open: jest.fn(), snapshot: {
      balance: 9500, invested: 0, due: 0, card: { number: '0000', blocked: 0 },
      keys: [], favorites: [], receipts: [],
      movements: [{ id: 'local-1', data: null, descricao: 'PIX simulado', valor: 5, tipo: 'debito' }],
    } }}>
      <StandaloneHarness />
    </LedgerContext.Provider>,
  );
  expect(await screen.findByText(/^-R\$\s*5,00$/)).toBeOnTheScreen();
  expect(screen.getByText(/^-R\$\s*56,70$/)).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Ocultar valores' }));
  expect(screen.queryByText(/^-R\$\s*(5,00|56,70)$/)).toBeNull();
  expect(screen.queryByText(/R\$\s*95,00/)).toBeNull();
  expect(screen.getByText('PIX simulado')).toBeOnTheScreen();
  expect(screen.getAllByText('R$ ••••')).toHaveLength(15);
  fireEvent.press(screen.getByRole('button', { name: 'Mostrar valores' }));
  expect(screen.getByText(/^-R\$\s*5,00$/)).toBeOnTheScreen();
});
