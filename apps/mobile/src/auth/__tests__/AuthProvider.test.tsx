import { appConfig } from '@dupla4/core';
import { fireEvent, renderAsync, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoginScreen } from '../../screens/LoginScreen';
import { AuthProvider, useSession } from '../AuthProvider';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
}));

const originalConfig = { ...appConfig };
const initialMetrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 24, right: 0, bottom: 24, left: 0 },
};

function SessionGate() {
  const { isRestoring, user } = useSession();
  if (isRestoring) return null;
  return user ? <Text>{user.name}</Text> : <SafeAreaProvider initialMetrics={initialMetrics}><LoginScreen /></SafeAreaProvider>;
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
  const cpf = screen.getByPlaceholderText('CPF');
  fireEvent.changeText(cpf, '52998224725');
  expect(screen.getByPlaceholderText('CPF')).toHaveDisplayValue('529.982.247-25');
  fireEvent.changeText(screen.getByPlaceholderText('Senha'), 'test-password');
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));
}

it('salva a sessão e libera o conteúdo autenticado após o login', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ token: 'test-session', user: { id: 'user-1', name: 'Pessoa de teste' } }),
  } as Response);

  await submitLogin();
  expect(await screen.findByText('Pessoa de teste')).toBeOnTheScreen();
  expect(fetch).toHaveBeenCalledWith('https://api.example.test/auth/login', expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ cpf: '52998224725', senha: 'test-password' }),
  }));
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('dupla4.session.token', 'test-session');
});

it('mostra a falha de autenticação sem salvar uma sessão e volta a permitir envio', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ code: 'INVALID_CREDENTIALS', message: 'CPF ou senha inválidos.' }),
  } as Response);

  await submitLogin();
  expect(await screen.findByText('CPF ou senha inválidos.')).toBeOnTheScreen();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Acessar minha conta' })).toBeEnabled());
});

it('não inicia uma sessão quando o servidor não devolve um token', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ token: null, user: null }),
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
  fireEvent.press(screen.getByRole('button', { name: 'Acessar minha conta' }));
  expect(screen.getByText('Informe um CPF válido.')).toBeOnTheScreen();
  expect(fetch).not.toHaveBeenCalled();
});
