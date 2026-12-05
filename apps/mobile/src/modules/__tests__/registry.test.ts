import { getEnabledModules, loadFeatureModule } from '../registry';

describe('module registry', () => {
  it('filtra módulos pela configuração ativa', () => {
    expect(getEnabledModules(['cards']).map((module) => module.id)).toEqual(['cards']);
  });

  it('recusa um módulo desativado com o fallback esperado', async () => {
    await expect(loadFeatureModule('account', [])).rejects.toThrow('Módulo indisponível');
  });
});
