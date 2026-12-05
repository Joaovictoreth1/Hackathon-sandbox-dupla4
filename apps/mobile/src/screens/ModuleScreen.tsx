import { appEventBus, colors, ErrorState, LoadingState, Screen, spacing, Text } from '@dupla4/core';
import type { FeatureModule } from '@dupla4/core';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Component, lazy, Suspense, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { loadFeatureModule, moduleRegistry, resetModuleLoad } from '../modules/registry';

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
  const navigation = useNavigation();
  const { moduleId, routeName } = route.params;
  const [attempt, setAttempt] = useState(0);
  const meta = moduleRegistry.find((item) => item.id === moduleId);
  const title = moduleId === 'cards' ? 'Meu cartão' : meta?.title ?? 'Módulo';

  const retry = () => {
    resetModuleLoad(moduleId);
    setAttempt((current) => current + 1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Voltar</Text>
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        <View style={styles.spacer} />
      </View>
      <View style={styles.body}>
        <ModuleAttempt
          key={`${moduleId}-${routeName}-${attempt}`}
          moduleId={moduleId}
          routeName={routeName}
          onRetry={retry}
        />
      </View>
    </View>
  );
}

function ModuleAttempt({
  moduleId,
  routeName,
  onRetry,
}: RootStackParamList['Feature'] & { onRetry: () => void }) {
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
        <LazyRoute />
      </Suspense>
    </ModuleErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  backButton: { minWidth: 72, minHeight: 36, justifyContent: 'center' },
  backText: { color: colors.primaryDark, fontWeight: '700', fontSize: 15 },
  headerTitle: { color: colors.text, fontWeight: '700', fontSize: 17 },
  spacer: { width: 72 },
  body: { flex: 1 },
});
