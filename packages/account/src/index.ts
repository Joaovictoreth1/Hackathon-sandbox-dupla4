import type { FeatureModule } from '@dupla4/core';
import { AccountHomeEntry, AccountScreen } from './screens/AccountScreen';

const module: FeatureModule = {
  id: 'account',
  title: 'Minha Conta',
  icon: 'wallet',
  entryRoute: 'Account',
  routes: [{ name: 'Account', component: AccountScreen, options: { title: 'Minha Conta' } }],
  homeEntry: AccountHomeEntry,
};

export default module;
export { StandaloneHarness } from './screens/AccountScreen';
