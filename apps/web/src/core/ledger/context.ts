import { createContext, useContext } from 'react';
import type { RecordEntry } from '../contracts';

export type SimulatedFlow = 'pay' | 'pix' | 'transfer' | 'invest' | 'help';
export type SimulatedOperation = 'pay' | 'pix' | 'transfer' | 'invest' | 'redeem';

export type SimulatedDraft = {
  kind: SimulatedOperation;
  cents: number;
  detail: string;
};

export type SimulatedReceipt = SimulatedDraft & {
  id: string;
  date: string;
};

export type SimulatedLedgerValue = {
  balanceCents: number | null;
  investedCents: number;
  entries: RecordEntry[];
  activeFlow: SimulatedFlow | null;
  openFlow: (flow: SimulatedFlow) => void;
  closeFlow: () => void;
  seedAccount: (balance: number | null) => void;
  apply: (draft: SimulatedDraft) => SimulatedReceipt;
};

export const SimulatedLedgerContext = createContext<SimulatedLedgerValue | null>(null);

export const useSimulatedLedger = () => useContext(SimulatedLedgerContext);
