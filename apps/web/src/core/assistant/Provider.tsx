import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { SeniorAssistantDialog } from './SeniorAssistantDialog';

type AssistantControls = { openAssistant: () => void };
const AssistantContext = createContext<AssistantControls | null>(null);

export function useSeniorAssistant() {
  return useContext(AssistantContext);
}

export function SeniorAssistantProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const controls = { openAssistant: () => setOpen(true) };
  return (
    <AssistantContext.Provider value={controls}>
      {children}
      {open ? <SeniorAssistantDialog onClose={() => setOpen(false)} /> : null}
    </AssistantContext.Provider>
  );
}
