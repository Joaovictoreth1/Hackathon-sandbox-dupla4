import { ErrorState, LoadingState, Screen } from '@dupla4/core';
import type { FeatureModule } from '@dupla4/core';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Component, lazy, Suspense, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { RootStackParamList } from '../../App';
import { loadFeatureModule, resetModuleLoad } from '../modules/registry';

interface BoundaryProps {
  children: ReactNode;
  onRetry: () => void;
}

interface BoundaryState {
  failed: boolean;
}

class ModuleErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <Screen>
          <ErrorState message="Módulo indisponível" onRetry={this.props.onRetry} />
        </Screen>
      );
    }
    return this.props.children;
  }
}

export function ModuleScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Feature'>>();
  const { moduleId, routeName } = route.params;
  const [attempt, setAttempt] = useState(0);
  const retry = () => {
    resetModuleLoad(moduleId);
    setAttempt((current) => current + 1);
  };
  return <ModuleAttempt key={`${moduleId}-${routeName}-${attempt}`} moduleId={moduleId} routeName={routeName} onRetry={retry} />;
}

function ModuleAttempt({ moduleId, routeName, onRetry }: RootStackParamList['Feature'] & { onRetry: () => void }) {
  const LazyRoute = useMemo(
    () =>
      lazy(async () => {
        const feature: FeatureModule = await loadFeatureModule(moduleId);
        const target = feature.routes.find((item) => item.name === (routeName ?? feature.entryRoute));
        if (!target) throw new Error('Rota indisponível');
        return { default: target.component };
      }),
    [moduleId, routeName],
  );

  return (
    <ModuleErrorBoundary onRetry={onRetry}>
      <Suspense fallback={<Screen><LoadingState label="Abrindo módulo..." /></Screen>}>
        <LazyRoute />
      </Suspense>
    </ModuleErrorBoundary>
  );
}
