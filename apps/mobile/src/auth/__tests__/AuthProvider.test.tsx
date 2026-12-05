import { appConfig } from '@dupla4/core';
import { fireEvent, renderAsync, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { Text } from 'react-native';
import { LoginScreen } from '../../screens/LoginScreen';
import { AuthProvider, useSession } from '../AuthProvider';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
}));

const originalConfig = { ...appConfig };

function SessionGate() {
  const { isRestoring, user } = useSession();
  if (isRestoring) return null;
  return user ? <Text>{user.name}</Text> : <LoginScreen />;
}

beforeEach(() => {
  appConfig.baseUrl = 'https://api.example.test';
  appConfig.useMocks = false;
});

afterEach(() => {
  Object.assign(appConfig, originalConfig);
  jest.restoreAllMocks();
});

async function submitLogin() {
  await renderAsync(<AuthProvider><SessionGate /></AuthProvider>);
  const cpf = screen.getByPlaceholderText('000.000.000-00');
  fireEvent.changeText(cpf, '12345678900');
  expect(screen.getByPlaceholderText('000.000.000-00')).toHaveDisplayValue('123.456.789-00');
  fireEvent.changeText(screen.getByPlaceholderText('Senha'), 'Senha@12');
  fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
}

it('salva a sessão e libera o conteúdo autenticado após o login', async () => {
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
        user: { cpf: '12345678900', password: 'Senha@12' },
      }),
    }),
  );
  expect(fetch).toHaveBeenNthCalledWith(
    2,
    'https://api.example.test/home',
    expect.objectContaining({
      method: 'GET',
      headers: expect.objectContaining({ AuthHeader: 'Bearer test-session' }),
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
  expect(await screen.findByText('CPF ou senha inválidos.')).toBeOnTheScreen();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled());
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
  const password = screen.getByPlaceholderText('Senha');
  expect(password.props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Mostrar senha' }));
  expect(screen.getByPlaceholderText('Senha').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Ocultar senha' }));
  expect(screen.getByPlaceholderText('Senha').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));
  expect(screen.getByText('CPF inválido')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
});
