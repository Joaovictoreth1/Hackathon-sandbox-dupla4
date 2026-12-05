import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { RecordEntry } from '../contracts';
import { SimulatedLedgerContext } from './context';
import type { SimulatedDraft, SimulatedFlow, SimulatedReceipt } from './context';
import { SimulatedLedgerDialog } from './Dialog';

type LedgerState = {
  balanceCents: number | null;
  investedCents: number;
  dueCents: number | null;
  limitCents: number | null;
  cardBlocked: boolean;
  entries: RecordEntry[];
};

const initialLedger: LedgerState = {
  balanceCents: null, investedCents: 0, dueCents: null, limitCents: null, cardBlocked: false, entries: [],
};

export function SimulatedLedgerProvider({ children }: { children: ReactNode }) {
  const [ledger, setLedger] = useState<LedgerState>(initialLedger);
  const ledgerRef = useRef(ledger);
  const [valuesVisible, setValuesVisible] = useState(true);
  const [activeFlow, setActiveFlow] = useState<SimulatedFlow | null>(null);
  ledgerRef.current = ledger;

  const seedAccount = useCallback((balance: number | null, due?: number | null, limit?: number | null) => {
    const current = ledgerRef.current;
    const next = { ...current };
    if (current.balanceCents === null && balance !== null && Number.isFinite(balance) && balance >= 0) {
      const value = Math.round(balance * 100);
      if (Number.isSafeInteger(value)) next.balanceCents = value;
    }
    if (current.dueCents === null && due !== null && due !== undefined && Number.isFinite(due) && due >= 0) {
      const value = Math.round(due * 100);
      if (Number.isSafeInteger(value)) next.dueCents = value;
    }
    if (current.limitCents === null && limit !== null && limit !== undefined && Number.isFinite(limit) && limit >= 0) {
      const value = Math.round(limit * 100);
      if (Number.isSafeInteger(value)) next.limitCents = value;
    }
    if (next.balanceCents === current.balanceCents && next.dueCents === current.dueCents
      && next.limitCents === current.limitCents) return;
    ledgerRef.current = next;
    setLedger(next);
  }, []);

  const apply = useCallback((draft: SimulatedDraft): SimulatedReceipt => {
    const current = ledgerRef.current;
    if (current.balanceCents === null) throw new Error('O saldo da conta ainda não foi carregado.');
    if (!Number.isSafeInteger(draft.cents) || draft.cents <= 0) throw new Error('Informe um valor maior que zero.');
    if (draft.kind === 'redeem') {
      if (draft.cents > current.investedCents) throw new Error('Saldo investido insuficiente.');
    } else if (draft.cents > current.balanceCents) {
      throw new Error('Saldo disponível insuficiente.');
    }
    if (draft.kind === 'invoice-pay' && current.dueCents !== null && draft.cents > current.dueCents) {
      throw new Error('O valor excede a fatura atual.');
    }

    const receipt: SimulatedReceipt = {
      ...draft,
      id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
    };
    const entry = {
      id: receipt.id,
      description: receipt.detail,
      amount: draft.cents / 100,
      date: receipt.date,
      kind: draft.kind === 'redeem' || draft.kind === 'deposit' ? 'credit' as const : 'debit' as const,
    };
    const next: LedgerState = {
      ...current,
      balanceCents: current.balanceCents + (draft.kind === 'redeem' || draft.kind === 'deposit' ? draft.cents : -draft.cents),
      investedCents: current.investedCents
        + (draft.kind === 'invest' ? draft.cents : draft.kind === 'redeem' ? -draft.cents : 0),
      dueCents: draft.kind === 'invoice-pay' && current.dueCents !== null
        ? current.dueCents - draft.cents : current.dueCents,
      entries: [entry, ...current.entries],
    };
    ledgerRef.current = next;
    setLedger(next);
    return receipt;
  }, []);

  const openFlow = useCallback((flow: SimulatedFlow) => setActiveFlow(flow), []);
  const closeFlow = useCallback(() => setActiveFlow(null), []);
  const toggleValuesVisible = useCallback(() => setValuesVisible((visible) => !visible), []);
  const setCardBlocked = useCallback((blocked: boolean) => {
    setLedger((current) => {
      const next = { ...current, cardBlocked: blocked };
      ledgerRef.current = next;
      return next;
    });
  }, []);
  const value = useMemo(() => ({
    ...ledger,
    valuesVisible,
    activeFlow,
    openFlow,
    closeFlow,
    seedAccount,
    toggleValuesVisible,
    setCardBlocked,
    apply,
  }), [ledger, valuesVisible, activeFlow, openFlow, closeFlow, seedAccount, toggleValuesVisible, setCardBlocked, apply]);

  return (
    <SimulatedLedgerContext.Provider value={value}>
      {children}
      {activeFlow ? <SimulatedLedgerDialog key={activeFlow} flow={activeFlow} /> : null}
    </SimulatedLedgerContext.Provider>
  );
}
