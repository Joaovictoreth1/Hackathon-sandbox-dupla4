import { useCallback, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { RecordEntry } from '../contracts';
import { SimulatedLedgerContext } from './context';
import type { SimulatedDraft, SimulatedFlow, SimulatedReceipt } from './context';
import { SimulatedLedgerDialog } from './Dialog';

type LedgerState = {
  balanceCents: number | null;
  investedCents: number;
  entries: RecordEntry[];
};

const initialLedger: LedgerState = { balanceCents: null, investedCents: 0, entries: [] };

export function SimulatedLedgerProvider({ children }: { children: ReactNode }) {
  const [ledger, setLedger] = useState<LedgerState>(initialLedger);
  const ledgerRef = useRef(ledger);
  const [activeFlow, setActiveFlow] = useState<SimulatedFlow | null>(null);
  ledgerRef.current = ledger;

  const seedAccount = useCallback((balance: number | null) => {
    if (balance === null || !Number.isFinite(balance) || balance < 0) return;
    const balanceCents = Math.round(balance * 100);
    if (!Number.isSafeInteger(balanceCents)) return;
    const current = ledgerRef.current;
    if (current.balanceCents !== null) return;
    const next = { ...current, balanceCents };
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
      kind: draft.kind === 'redeem' ? 'credit' as const : 'debit' as const,
    };
    const next: LedgerState = {
      balanceCents: current.balanceCents + (draft.kind === 'redeem' ? draft.cents : -draft.cents),
      investedCents: current.investedCents
        + (draft.kind === 'invest' ? draft.cents : draft.kind === 'redeem' ? -draft.cents : 0),
      entries: [entry, ...current.entries],
    };
    ledgerRef.current = next;
    setLedger(next);
    return receipt;
  }, []);

  const openFlow = useCallback((flow: SimulatedFlow) => setActiveFlow(flow), []);
  const closeFlow = useCallback(() => setActiveFlow(null), []);
  const value = useMemo(() => ({
    ...ledger,
    activeFlow,
    openFlow,
    closeFlow,
    seedAccount,
    apply,
  }), [ledger, activeFlow, openFlow, closeFlow, seedAccount, apply]);

  return (
    <SimulatedLedgerContext.Provider value={value}>
      {children}
      {activeFlow ? <SimulatedLedgerDialog key={activeFlow} flow={activeFlow} /> : null}
    </SimulatedLedgerContext.Provider>
  );
}
