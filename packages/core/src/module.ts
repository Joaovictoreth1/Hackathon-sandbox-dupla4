import type React from 'react';

export interface FeatureModule {
  id: 'account' | 'cards' | string;
  title: string;
  icon?: string;
  entryRoute: string;
  routes: {
    name: string;
    component: React.ComponentType<any>;
    options?: { title?: string };
  }[];
  homeEntry?: React.ComponentType<{ onPress: () => void }>;
}
