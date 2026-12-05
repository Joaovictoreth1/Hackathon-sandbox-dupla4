import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { moduleRegistry, resetModuleLoad } from '../../modules/registry';
import { ModuleScreen } from '../ModuleScreen';

jest.mock('@react-navigation/native', () => ({
  useRoute: () => ({ params: { moduleId: 'account' } }),
  useNavigation: () => ({
    canGoBack: () => true,
    goBack: jest.fn(),
    navigate: jest.fn(),
  }),
}));

afterEach(() => {
  resetModuleLoad('account');
  jest.restoreAllMocks();
});

it('exibe o fallback quando o carregamento falha e recria a rota ao tentar novamente', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  const load = jest.spyOn(moduleRegistry[0], 'load')
    .mockRejectedValueOnce(new Error('Falha no carregamento'))
    .mockResolvedValueOnce({
      default: {
        id: 'account',
        title: 'Minha Conta',
        entryRoute: 'Account',
        routes: [{ name: 'Account', component: () => <Text>Conta carregada</Text> }],
      },
    });

  render(<ModuleScreen />);
  expect(await screen.findByText('Módulo indisponível')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(await screen.findByText('Conta carregada')).toBeOnTheScreen();
  expect(screen.queryByText('Módulo indisponível')).not.toBeOnTheScreen();
  expect(load).toHaveBeenCalledTimes(2);
});
