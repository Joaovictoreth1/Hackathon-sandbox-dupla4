import { render, screen } from '@testing-library/react-native';
import * as account from '@dupla4/account';
import * as cards from '@dupla4/cards';
import { createElement } from 'react';
import { getEnabledModules, loadFeatureModule } from '../registry';

describe('module registry', () => {
  it('filtra módulos pela configuração ativa', () => {
    expect(getEnabledModules(['cards']).map((module) => module.id)).toEqual(['cards']);
  });

  it('recusa um módulo desativado com o fallback esperado', async () => {
    await expect(loadFeatureModule('account', [])).rejects.toThrow('Módulo indisponível');
  });

  it.each([
    { id: 'account', entry: 'Account', feature: account, fixture: 'Pix Recebido' },
    { id: 'cards', entry: 'Cards', feature: cards, fixture: 'Supermercado' },
  ])('exporta o contrato e executa o harness isolado de $id', async ({ id, entry, feature, fixture }) => {
    expect(feature.default).toMatchObject({ id, entryRoute: entry });
    expect(feature.default.routes.find((route) => route.name === entry)?.component).toEqual(expect.any(Function));

    render(createElement(feature.StandaloneHarness));
    expect(await screen.findByText(fixture, { includeHiddenElements: true })).toBeOnTheScreen();
    if (id === 'cards') expect(screen.getByText('Faturas anteriores')).toBeOnTheScreen();
  });
});
