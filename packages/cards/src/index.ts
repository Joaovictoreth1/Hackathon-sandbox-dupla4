import type { FeatureModule } from '@dupla4/core';
import { CardsHomeEntry, CardsScreen } from './screens/CardsScreen';

const module: FeatureModule = {
  id: 'cards',
  title: 'Meus Cartões',
  icon: 'credit-card',
  entryRoute: 'Cards',
  routes: [{ name: 'Cards', component: CardsScreen, options: { title: 'Meus Cartões' } }],
  homeEntry: CardsHomeEntry,
};

export default module;
export { StandaloneHarness } from './screens/CardsScreen';
