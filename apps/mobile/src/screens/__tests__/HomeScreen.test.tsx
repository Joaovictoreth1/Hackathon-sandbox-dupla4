import * as accountModule from '@dupla4/account';
import * as cardsModule from '@dupla4/cards';
import { createHttpClient, HttpProvider, LedgerContext, SessionContext } from '@dupla4/core';
import type { LedgerSnapshot } from '@dupla4/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { moduleRegistry, resetModuleLoad } from '../../modules/registry';
import { HomeScreen } from '../HomeScreen';
import { useLedgerRepository } from '../LedgerProvider';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('../../auth/AuthProvider', () => ({
  useSession: () => ({ user: { id: '1', name: 'Alice' }, isRegisteredProfile: true, isDemo: false }),
}));
jest.mock('../LedgerProvider', () => ({ useLedgerRepository: jest.fn() }));

const retry = jest.fn();
const open = jest.fn();
const http = createHttpClient({ baseUrl: 'https://api.example.test' });
const session = {
  token: 'local-profile:1', user: { id: '1', name: 'Alice' }, isDemo: true,
  signIn: jest.fn(), signOut: jest.fn(),
};

afterEach(() => {
  resetModuleLoad('account');
  resetModuleLoad('cards');
  jest.restoreAllMocks();
});

function home(snapshot: LedgerSnapshot | null, error = '') {
  jest.mocked(useLedgerRepository).mockReturnValue({ snapshot, repository: null, error, retry, refresh: jest.fn() });
  return (
    <HttpProvider client={http}>
      <SessionContext.Provider value={session}>
        <LedgerContext.Provider value={{ snapshot, isDemo: true, isRegisteredProfile: true, open }}>
          <HomeScreen />
        </LedgerContext.Provider>
      </SessionContext.Provider>
    </HttpProvider>
  );
}

it('mostra esqueletos no início e só exibe o saldo e cartão reais após carregar a carteira', async () => {
  const loadAccount = jest.spyOn(moduleRegistry[0], 'load').mockResolvedValue(accountModule);
  const loadCards = jest.spyOn(moduleRegistry[1], 'load').mockResolvedValue(cardsModule);
  const view = render(home(null));
  expect(screen.getByRole('progressbar', { name: 'Carregando saldo...' })).toBeOnTheScreen();
  expect(screen.getByRole('progressbar', { name: 'Carregando cartão...' })).toBeOnTheScreen();
  expect(screen.queryByText(/R\$\s*0,00/)).toBeNull();
  expect(screen.queryByText('Final —')).toBeNull();
  expect(loadAccount).not.toHaveBeenCalled();
  expect(loadCards).not.toHaveBeenCalled();

  view.rerender(home({
    balance: 7500, invested: 0, due: 0, card: { number: '5100000000006756', blocked: 0 },
    keys: [], favorites: [], movements: [], receipts: [],
  }));
  expect(await screen.findByText('R$75,00')).toBeOnTheScreen();
  expect(await screen.findByText('Final 6756')).toBeOnTheScreen();
  expect(screen.queryByRole('progressbar')).toBeNull();
});

it('oferece nova tentativa quando a carteira não abre', () => {
  render(home(null, 'Não foi possível abrir a carteira local.'));
  expect(screen.getByText('Não foi possível abrir a carteira local.')).toBeOnTheScreen();
  expect(screen.queryByRole('progressbar')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
