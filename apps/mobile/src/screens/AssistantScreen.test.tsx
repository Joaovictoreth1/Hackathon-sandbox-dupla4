import { fireEvent, render, screen } from '@testing-library/react-native';
import type { LedgerRepository } from '@dupla4/core';
import { AssistantScreen } from './AssistantScreen';
import { useLedgerRepository } from './LedgerProvider';

jest.mock('./LedgerProvider', () => ({ useLedgerRepository: jest.fn() }));

const snapshot = {
  balance: 43_000,
  invested: 0,
  due: 154_032,
  card: { number: '0000 1234 5678 9012', blocked: 0 },
  keys: [],
  favorites: [],
  movements: [],
  receipts: [],
};

const receipt = {
  id: 'receipt-1',
  kind: 'pix' as const,
  detail: 'jorge@example.com',
  cents: 1_000,
  date: '2026-01-01T00:00:00.000Z',
};

function setup() {
  const repository = {
    execute: jest.fn().mockResolvedValue(receipt),
    setCardBlocked: jest.fn().mockResolvedValue(undefined),
    snapshot: jest.fn().mockResolvedValue({ ...snapshot, balance: 42_000 }),
  };
  const refresh = jest.fn().mockResolvedValue(undefined);
  jest.mocked(useLedgerRepository).mockReturnValue({
    repository: repository as unknown as LedgerRepository,
    snapshot,
    error: '',
    retry: jest.fn(),
    refresh,
  });
  const navigation = { goBack: jest.fn(), navigate: jest.fn() };
  render(<AssistantScreen navigation={navigation as never} route={{ key: 'assistant', name: 'Assistant' } as never} />);
  return { repository, refresh };
}

it('confirms a PIX through the repository and shows a receipt', async () => {
  const { repository, refresh } = setup();

  fireEvent.changeText(screen.getByLabelText('Mensagem para Senior IA'), 'pix de 10 reais para jorge@example.com');
  fireEvent.press(screen.getByRole('button', { name: 'Enviar mensagem' }));
  expect(screen.getByText(/Enviar PIX de/)).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }));

  expect(await screen.findByText(/Pronto! PIX de/)).toBeOnTheScreen();
  expect(repository.execute).toHaveBeenCalledTimes(1);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it('cancels a suggested action without calling the repository', () => {
  const { repository } = setup();

  fireEvent.changeText(screen.getByLabelText('Mensagem para Senior IA'), 'pix de 10 reais para jorge@example.com');
  fireEvent.press(screen.getByRole('button', { name: 'Enviar mensagem' }));
  fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));

  expect(repository.execute).not.toHaveBeenCalled();
});
