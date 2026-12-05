import { createContext, useContext } from 'react';
import type { LedgerShortcut, LedgerSnapshot } from './ledger';

export const LedgerContext = createContext<{
  snapshot: LedgerSnapshot | null;
  isDemo: boolean;
  isRegisteredProfile?: boolean;
  open: (shortcut: LedgerShortcut) => void;
} | null>(null);

export const useLedger = () => useContext(LedgerContext);
