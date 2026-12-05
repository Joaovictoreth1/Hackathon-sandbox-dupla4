import { appEventBus, ErrorState, LoadingState, Screen } from '@dupla4/core';
import type { BankingTab, FeatureModule } from '@dupla4/core';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Component, lazy, Suspense, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { RootStackParamList } from '../../App';
import { loadFeatureModule, resetModuleLoad } from '../modules/registry';

interface BoundaryProps {
  children: ReactNode;
  moduleId: string;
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

  componentDidCatch(error: Error) {
    appEventBus.publish('module:failed', {
      moduleId: this.props.moduleId,
      message: error.message,
    });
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
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { moduleId, routeName } = route.params;
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    resetModuleLoad(moduleId);
    setAttempt((current) => current + 1);
  };
  const onBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('Home');
  };
  const onTab = (tab: BankingTab) => {
    if (tab === 'home') navigation.navigate('Home');
    else navigation.navigate('Feature', { moduleId: tab });
  };

  return (
    <ModuleAttempt
      key={`${moduleId}-${routeName}-${attempt}`}
      moduleId={moduleId}
      routeName={routeName}
      onRetry={retry}
      onBack={onBack}
      onTab={onTab}
    />
  );
}

function ModuleAttempt({
  moduleId,
  routeName,
  onRetry,
  onBack,
  onTab,
}: RootStackParamList['Feature'] & {
  onRetry: () => void;
  onBack: () => void;
  onTab: (tab: BankingTab) => void;
}) {
  const LazyRoute = useMemo(
    () =>
      lazy(async () => {
        const feature: FeatureModule = await loadFeatureModule(moduleId);
        const target = feature.routes.find((item) => item.name === (routeName ?? feature.entryRoute));
        if (!target) throw new Error('Rota indisponível');
        appEventBus.publish('module:loaded', { moduleId });
        return { default: target.component };
      }),
    [moduleId, routeName],
  );

  return (
    <ModuleErrorBoundary moduleId={moduleId} onRetry={onRetry}>
      <Suspense fallback={<Screen><LoadingState label="Abrindo módulo..." /></Screen>}>
        <LazyRoute onBack={onBack} onTab={onTab} />
      </Suspense>
    </ModuleErrorBoundary>
  );
}
