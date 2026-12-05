import { createContext, useContext } from 'react';
import type { RecordEntry } from '../contracts';

export type SimulatedFlow = 'pay' | 'pix' | 'transfer' | 'invest' | 'help' | 'invoice-plan';
export type SimulatedOperation = 'pay' | 'pix' | 'transfer' | 'invest' | 'redeem' | 'invoice-pay' | 'deposit';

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
  dueCents: number | null;
  limitCents: number | null;
  cardBlocked: boolean;
  valuesVisible: boolean;
  entries: RecordEntry[];
  activeFlow: SimulatedFlow | null;
  openFlow: (flow: SimulatedFlow) => void;
  closeFlow: () => void;
  seedAccount: (balance: number | null, due?: number | null, limit?: number | null) => void;
  toggleValuesVisible: () => void;
  setCardBlocked: (blocked: boolean) => void;
  apply: (draft: SimulatedDraft) => SimulatedReceipt;
};

export const SimulatedLedgerContext = createContext<SimulatedLedgerValue | null>(null);

export const useSimulatedLedger = () => useContext(SimulatedLedgerContext);
