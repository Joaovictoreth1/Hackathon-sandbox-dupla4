import { Component, lazy, Suspense, useMemo, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { ModuleProps } from '../core/contracts';
import { Alert, Button, Skeleton } from '../core/design-system/ui';

type Loader = () => Promise<{ default: ComponentType<ModuleProps> }>;

export class ModuleErrorBoundary extends Component<{ children: ReactNode; retry: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="space-y-3">
        <Alert message="Módulo indisponível no momento." onRetry={this.props.retry} />
        <Button kind="secondary" onClick={() => window.location.reload()}>Recarregar a página</Button>
      </div>
    );
  }
}

export function ModuleSlot({ load, ...props }: ModuleProps & { load: Loader }) {
  const [attempt, setAttempt] = useState(0);
  return <ModuleAttempt key={attempt} load={load} {...props} retry={() => setAttempt((count) => count + 1)} />;
}

function ModuleAttempt({ load, retry, ...props }: ModuleProps & { load: Loader; retry: () => void }) {
  const Feature = useMemo(() => lazy(load), [load]);
  return (
    <ModuleErrorBoundary retry={retry}>
      <Suspense fallback={<Skeleton label="Abrindo módulo…" />}>
        <Feature {...props} />
      </Suspense>
    </ModuleErrorBoundary>
  );
}
