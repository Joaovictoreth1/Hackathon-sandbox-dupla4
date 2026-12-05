import { LedgerContext, openLedger } from '@dupla4/core';
import type { LedgerRepository, LedgerShortcut, LedgerSnapshot } from '@dupla4/core';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { openLocalDatabase } from '../database';

const RepositoryContext = createContext<{
  repository: LedgerRepository | null;
  snapshot: LedgerSnapshot | null;
  error: string;
  retry: () => void;
  refresh: () => Promise<void>;
} | null>(null);

export const useLedgerRepository = () => useContext(RepositoryContext);

export function LedgerProvider({ owner, isDemo, isRegisteredProfile, open, children }: {
  owner: string | null;
  isDemo: boolean;
  isRegisteredProfile: boolean;
  open: (shortcut: LedgerShortcut) => void;
  children: ReactNode;
}) {
  const [repository, setRepository] = useState<LedgerRepository | null>(null);
  const [snapshot, setSnapshot] = useState<LedgerSnapshot | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!owner) return;
    let active = true;
    setError('');
    void openLocalDatabase().then((db) => openLedger(db, owner)).then(async (repo) => {
      const current = await repo.snapshot();
      if (active) { setRepository(repo); setSnapshot(current); }
    }).catch(() => {
      if (active) setError('Não foi possível abrir a carteira local.');
    });
    return () => { active = false; };
  }, [owner, attempt]);

  const refresh = useCallback(async () => {
    if (repository) setSnapshot(await repository.snapshot());
  }, [repository]);

  return (
    <LedgerContext.Provider value={{ snapshot, isDemo, isRegisteredProfile, open }}>
      <RepositoryContext.Provider value={{
        repository, snapshot,
        error: owner ? error : 'Entre novamente para habilitar sua carteira de simulação.',
        retry: () => setAttempt((value) => value + 1), refresh,
      }}>
        {children}
      </RepositoryContext.Provider>
    </LedgerContext.Provider>
  );
}
