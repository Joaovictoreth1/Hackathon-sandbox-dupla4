import { fireEvent, render, screen } from '@testing-library/react-native';
import { ValueVisibilityProvider } from '@dupla4/core';
import type { LedgerRepository } from '@dupla4/core';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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

function setup(valuesVisible = true) {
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
  render(
    <SafeAreaProvider initialMetrics={{
      frame: { x: 0, y: 0, width: 360, height: 800 },
      insets: { top: 24, right: 0, bottom: 24, left: 0 },
    }}>
      <ValueVisibilityProvider visible={valuesVisible}>
        <AssistantScreen navigation={navigation as never} route={{ key: 'assistant', name: 'Assistant' } as never} />
      </ValueVisibilityProvider>
    </SafeAreaProvider>,
  );
  return { repository, refresh };
}

it('confirms a PIX through the repository and shows a receipt', async () => {
  const { repository, refresh } = setup();

  fireEvent.changeText(screen.getByLabelText('Mensagem para Senior IA'), 'pix de 10 reais para jorge@example.com');
  fireEvent.press(screen.getByRole('button', { name: 'Enviar mensagem' }));
  expect(screen.getAllByText(/Enviar PIX de/).length).toBeGreaterThan(0);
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

it('replaces amount-bearing replies when global privacy is enabled', async () => {
  const { repository } = setup(false);

  fireEvent.changeText(screen.getByLabelText('Mensagem para Senior IA'), 'qual meu saldo?');
  fireEvent.press(screen.getByRole('button', { name: 'Enviar mensagem' }));

  expect(await screen.findByText('Seus valores estão ocultos. Toque no olho para exibir.')).toBeOnTheScreen();
  expect(repository.execute).not.toHaveBeenCalled();
});
