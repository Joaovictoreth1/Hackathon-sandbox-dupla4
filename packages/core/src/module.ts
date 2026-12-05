import type React from 'react';
import type { SessionValue } from './session';

export type SessionPort = Pick<SessionValue, 'token' | 'user' | 'signOut'>;

export type BankingTab = 'home' | 'account' | 'cards';

export interface ModuleNavigationProps {
  onBack: () => void;
  onTab: (tab: BankingTab) => void;
}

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

export interface AccountModuleContract extends FeatureModule {
  id: 'account';
}

export interface CardModuleContract extends FeatureModule {
  id: 'cards';
}

export interface DomainShortcut {
  id: string;
  label: string;
  icon: string;
  targetModule?: 'account' | 'cards';
}
