import { appConfig } from '@dupla4/core';
import type { FeatureModule } from '@dupla4/core';

export interface ModuleRegistryEntry {
  id: 'account' | 'cards';
  title: string;
  icon: string;
  load: () => Promise<{ default: FeatureModule }>;
}

export const moduleRegistry: ModuleRegistryEntry[] = [
  { id: 'account', title: 'Minha Conta', icon: '◉', load: () => import('@dupla4/account') },
  { id: 'cards', title: 'Meus Cartões', icon: '▣', load: () => import('@dupla4/cards') },
];

export function getEnabledModules(enabledModules: string[] = appConfig.enabledModules) {
  return moduleRegistry.filter((module) => enabledModules.includes(module.id));
}

const modulePromises = new Map<string, Promise<FeatureModule>>();

export function loadFeatureModule(
  moduleId: string,
  enabledModules: string[] = appConfig.enabledModules,
): Promise<FeatureModule> {
  if (!enabledModules.includes(moduleId)) {
    return Promise.reject(new Error('Módulo indisponível'));
  }
  const entry = moduleRegistry.find((module) => module.id === moduleId);
  if (!entry) return Promise.reject(new Error('Módulo indisponível'));
  const cached = modulePromises.get(moduleId);
  if (cached) return cached;
  const loadPromise = entry.load().then((feature) => feature.default);
  modulePromises.set(moduleId, loadPromise);
  return loadPromise;
}

export function resetModuleLoad(moduleId: string) {
  modulePromises.delete(moduleId);
}
