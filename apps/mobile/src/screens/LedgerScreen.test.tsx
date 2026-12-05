import { ValueVisibilityProvider } from '@dupla4/core';
import type { LedgerRepository, LedgerShortcut, LedgerSnapshot } from '@dupla4/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { useLedgerRepository } from './LedgerProvider';
import { LedgerScreen } from './LedgerScreen';

jest.mock('./LedgerProvider', () => ({ useLedgerRepository: jest.fn() }));

const snapshot: LedgerSnapshot = {
  balance: 9500, invested: 2500, due: 3250, card: { number: '0000', blocked: 0 },
  keys: [], favorites: [], movements: [],
  receipts: [{ id: 'receipt-1', kind: 'invoice-pay', detail: 'Pagar fatura', cents: 425, date: '2026-12-05' }],
};

function operation(shortcut: LedgerShortcut, visible: boolean) {
  const props = {
    route: { key: 'operation', name: 'Operation', params: { shortcut } },
    navigation: { goBack: () => undefined },
  } as ComponentProps<typeof LedgerScreen>;
  return <ValueVisibilityProvider visible={visible}><LedgerScreen {...props} /></ValueVisibilityProvider>;
}

it('oculta valores de faturas, comprovantes, parcelas e operações da carteira', () => {
  jest.mocked(useLedgerRepository).mockReturnValue({
    snapshot, repository: {} as LedgerRepository,
    error: '', retry: jest.fn(), refresh: jest.fn(),
  });

  const view = render(operation('invoice', true));
  expect(screen.getByText('R$32,50')).toBeOnTheScreen();
  expect(screen.getByText('R$4,25')).toBeOnTheScreen();
  view.rerender(operation('invoice', false));
  expect(screen.getAllByText('R$ ••••')).toHaveLength(2);
  expect(screen.queryByText(/R\$\s*\d/)).toBeNull();

  view.rerender(operation('invoice-plan', false));
  fireEvent.press(screen.getByRole('button', { name: 'Simular 2 parcelas' }));
  expect(screen.getByText('Parcela 1: R$ ••••')).toBeOnTheScreen();
  view.rerender(operation('invoice-plan', true));
  expect(screen.getByText(/Parcela 1: R\$\s*16,25/)).toBeOnTheScreen();

  view.rerender(operation('invest', false));
  expect(screen.getByText(/Aplicado em CDB simulado: R\$ ••••/)).toBeOnTheScreen();
  const amount = screen.getByLabelText('Valor em reais');
  expect(amount).toHaveProp('secureTextEntry', true);
  fireEvent.changeText(amount, '5,00');
  fireEvent.press(screen.getByRole('button', { name: 'Revisar operação' }));
  expect(screen.getByText('Revise a operação')).toBeOnTheScreen();
  expect(screen.getByText('R$ ••••')).toBeOnTheScreen();
  expect(screen.queryByText(/R\$\s*\d/)).toBeNull();
});
