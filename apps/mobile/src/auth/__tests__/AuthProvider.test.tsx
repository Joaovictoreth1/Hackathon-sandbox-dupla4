import { appConfig } from '@dupla4/core';
import { fireEvent, renderAsync, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { ScrollView, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { openLocalDatabase } from '../../database';
import { LoginScreen } from '../../screens/LoginScreen';
import { AuthProvider, useSession } from '../AuthProvider';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../database', () => ({
  openLocalDatabase: jest.fn().mockResolvedValue({
    runAsync: jest.fn().mockResolvedValue(undefined),
    getFirstAsync: jest.fn(async (_sql, cpf) => cpf === '00000000000'
      ? { id: 1, nome: 'Bruno', senha_hash: 'demo-hash', senha_salt: 'demo-salt' } : null),
  }),
}));

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: jest.fn((_algorithm, input) => Promise.resolve(
    input === 'demo-salt:123456' || input === 'local-salt:test-password' ? 'demo-hash' : 'wrong',
  )),
}));

const originalConfig = { ...appConfig };
const initialMetrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 24, right: 0, bottom: 24, left: 0 },
};

function SessionGate({ onCreateAccount }: { onCreateAccount?: () => void } = {}) {
  const { isRestoring, isDemo, user } = useSession();
  if (isRestoring) return null;
  return user
    ? <Text>{isDemo ? 'Sessão de demonstração' : user.name}</Text>
    : <SafeAreaProvider initialMetrics={initialMetrics}><LoginScreen onCreateAccount={onCreateAccount} /></SafeAreaProvider>;
}

beforeEach(() => {
  appConfig.baseUrl = 'https://api.example.test';
  appConfig.useMocks = false;
  appConfig.clientId = 'cliente-id';
  appConfig.clientSecret = 'cliente-secret';
});

afterEach(() => {
  Object.assign(appConfig, originalConfig);
  jest.restoreAllMocks();
});

async function submitLogin() {
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);
  const cpf = screen.getByLabelText('CPF');
  fireEvent.changeText(cpf, '52998224725');
  expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25');
  fireEvent.changeText(screen.getByLabelText('Senha'), 'test-password');
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));
}

it('compacts login when the IME shrinks the viewport without resetting the form', async () => {
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);
  const scroll = screen.UNSAFE_getByType(ScrollView);
  expect(screen.getByText('Acesse sua conta para continuar.')).toBeOnTheScreen();
  fireEvent.changeText(screen.getByLabelText('CPF'), '52998224725');
  fireEvent(scroll, 'layout', { nativeEvent: { layout: { height: 388 } } });
  expect(screen.queryByText('Acesse sua conta para continuar.')).toBeNull();
  expect(screen.getByLabelText('CPF')).toHaveDisplayValue('529.982.247-25');
  expect(screen.getByRole('button', { name: 'Acessar minha conta' })).toBeOnTheScreen();
  fireEvent(scroll, 'layout', { nativeEvent: { layout: { height: 752 } } });
  expect(screen.getByText('Acesse sua conta para continuar.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Entrar na demonstração' })).toBeOnTheScreen();
});

it('descarta um token legado sem identidade e pede novo login', async () => {
  jest.mocked(SecureStore.getItemAsync)
    .mockResolvedValueOnce(null).mockResolvedValueOnce('legacy-token').mockResolvedValueOnce(null);
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);
  expect(await screen.findByText('Entre novamente para recuperar o acesso à sua conta.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Acessar minha conta' })).toBeOnTheScreen();
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('dupla4.session.token');
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('dupla4.session.user');
});

it('salva a sessão via POST /login + GET /home e libera o conteúdo autenticado', async () => {
  const fetch = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ token: 'test-session' }),
    } as Response)
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ nome: 'Bruno', possuiCartao: true, possuiConta: true }),
    } as Response);

  await submitLogin();
  expect(await screen.findByText('Bruno')).toBeOnTheScreen();
  expect(fetch).toHaveBeenNthCalledWith(
    1,
    'https://api.example.test/login',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        clientId: 'cliente-id',
        clientSecret: 'cliente-secret',
        user: { cpf: '52998224725', password: 'test-password' },
      }),
    }),
  );
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('dupla4.session.token', 'test-session');
});

it('mostra a falha de autenticação sem salvar uma sessão e volta a permitir envio', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ message: 'CPF ou senha inválidos.' }),
  } as Response);

  await submitLogin();
  expect(await screen.findByText('CPF ou senha inválidos')).toBeOnTheScreen();
  expect(screen.queryByText('CPF inválido')).toBeNull();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Acessar minha conta' })).toBeEnabled());
});

it('oferece uma sessão demo local após falha de rede, sem enviar nem salvar o token demo', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'));

  await submitLogin();
  expect(await screen.findByText('Não foi possível conectar à API. Tente novamente ou entre na demonstração.')).toBeOnTheScreen();
  expect(screen.queryByText('Sessão de demonstração')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Entrar na demonstração' }));
  expect(await screen.findByText('Sessão de demonstração')).toBeOnTheScreen();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

it('não inicia uma sessão quando o servidor não devolve um token', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ token: null }),
  } as Response);

  await submitLogin();
  expect(await screen.findByText('Não foi possível iniciar sua sessão.')).toBeOnTheScreen();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

it('alterna a visibilidade da senha e recusa CPF inválido antes da rede', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch');
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);
  const password = screen.getByLabelText('Senha');
  expect(password.props.secureTextEntry).toBe(true);
  fireEvent.changeText(password, 'test-password');
  fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha' }));
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Ocultar senha' }));
  expect(screen.getByLabelText('Senha').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));
  expect(screen.getByText('CPF inválido')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
});

it.each([
  ['111.111.111-11', false],
  ['529.982.247-24', false],
  ['111.111.111-11', true],
  ['529.982.247-24', true],
] as const)('recusa o CPF %s no sandbox ou na demonstração (demo=%s)', async (cpf, useMocks) => {
  appConfig.baseUrl = 'https://sandbox.example.test';
  appConfig.useMocks = useMocks;
  const fetch = jest.spyOn(globalThis, 'fetch');
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);

  fireEvent.changeText(screen.getByLabelText('CPF'), cpf);
  fireEvent.changeText(screen.getByLabelText('Senha'), '123456');
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));

  expect(screen.getByText('CPF inválido')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

it('mantém a credencial de demonstração do Figma', async () => {
  appConfig.useMocks = true;
  const fetch = jest.spyOn(globalThis, 'fetch');
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);

  fireEvent.changeText(screen.getByLabelText('CPF'), '00000000000');
  fireEvent.changeText(screen.getByLabelText('Senha'), '123456');
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));

  expect(await screen.findByText('Sessão de demonstração', {}, { timeout: 8_000 })).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('dupla4.session.local-profile', '1');
}, 12_000);

it('abre o cadastro pelo link Criar conta', async () => {
  const open = jest.fn();
  await renderAsync(<AuthProvider><SessionGate onCreateAccount={open} /></AuthProvider>);
  fireEvent.press(screen.getByRole('link', { name: 'Criar conta' }));
  expect(open).toHaveBeenCalledTimes(1);
});

it('autentica pelo perfil local antes da API, mesmo no APK API', async () => {
  const db = await openLocalDatabase();
  jest.mocked(db.getFirstAsync).mockResolvedValueOnce({ id: 2, nome: 'Pessoa Local', senha_hash: 'demo-hash', senha_salt: 'local-salt' });
  const fetch = jest.spyOn(globalThis, 'fetch');
  await submitLogin();
  expect(await screen.findByText('Pessoa Local', {}, { timeout: 8_000 })).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('dupla4.session.local-profile', '2');
  expect(db.runAsync).toHaveBeenCalledWith(
    'UPDATE perfil SET senha_hash = ? WHERE id = ? AND senha_hash = ?',
    'pbkdf2-sha256-v1:0d22529c30ce36566a9d2521ad96e8b46290788034d3376be3f1951d0e72d9ec', 2, 'demo-hash',
  );
}, 12_000);

it('não encaminha uma senha errada de um perfil local para a API', async () => {
  const db = await openLocalDatabase();
  jest.mocked(db.getFirstAsync).mockResolvedValueOnce({ id: 2, nome: 'Pessoa Local', senha_hash: 'demo-hash', senha_salt: 'local-outro' });
  const fetch = jest.spyOn(globalThis, 'fetch');
  await submitLogin();
  expect(await screen.findByText('CPF ou senha inválidos')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
});
