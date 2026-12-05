import {
  appConfig,
  BottomTabBar,
  BrandWordmark,
  Card,
  ErrorState,
  Icon,
  LoadingState,
  readBoolean,
  readRecord,
  readText,
  ShortcutBar,
  SkeletonState,
  Text,
  useHttp,
  useTheme,
  useValueVisibility,
} from '@dupla4/core';
import type { FeatureModule } from '@dupla4/core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { useSession } from '../auth/AuthProvider';
import { loadFeatureModule, moduleRegistry, resetModuleLoad } from '../modules/registry';
import { useLedgerRepository } from './LedgerProvider';

interface HomeEntryBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

class HomeEntryBoundary extends Component<HomeEntryBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function UnavailableEntry({ onRetry }: { onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.unavailableCard}>
      <View style={styles.unavailableRow}>
        <Text variant="bodyBold">Módulo indisponível</Text>
        <Pressable accessibilityRole="button" onPress={onRetry}>
          <Text variant="bodyBold" style={{ color: colors.link }}>Tentar novamente</Text>
        </Pressable>
      </View>
    </Card>
  );
}

function HomeModuleCard({
  moduleId,
  onPress,
}: {
  moduleId: string;
  onPress: () => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [LazyHomeEntry, setLazyHomeEntry] = useState(() => createLazyHomeEntry(moduleId));
  const enabled = appConfig.enabledModules.includes(moduleId);
  const retry = () => {
    resetModuleLoad(moduleId);
    setLazyHomeEntry(() => createLazyHomeEntry(moduleId));
    setAttempt((current) => current + 1);
  };

  if (!enabled) return <UnavailableEntry onRetry={retry} />;
  return (
    <HomeEntryBoundary key={attempt} fallback={<UnavailableEntry onRetry={retry} />}>
      <Suspense
        fallback={(
          <Card style={styles.loadingCard}>
            <LoadingState label="Carregando..." />
          </Card>
        )}
      >
        <LazyHomeEntry onPress={onPress} />
      </Suspense>
    </HomeEntryBoundary>
  );
}

function createLazyHomeEntry(moduleId: string) {
  return lazy(async () => {
    const feature: FeatureModule = await loadFeatureModule(moduleId);
    if (!feature.homeEntry) throw new Error('Resumo do módulo indisponível');
    return { default: feature.homeEntry };
  });
}

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, isDemo, isRegisteredProfile, signOut } = useSession();
  const isLocal = isDemo || isRegisteredProfile;
  const ledger = useLedgerRepository();
  const waitingForLedger = isLocal && !ledger?.snapshot;
  const http = useHttp();
  const { colors } = useTheme();
  const { visible: valuesVisible, toggle: toggleValues } = useValueVisibility();
  const [homeName, setHomeName] = useState(user?.name ?? 'Bruno');
  const [homeLoading, setHomeLoading] = useState(!isLocal);
  const [products, setProducts] = useState({ account: isLocal, cards: isLocal });
  const [homeError, setHomeError] = useState<string | null>(null);
  const firstName = homeName.trim().split(/\s+/)[0] || user?.name?.trim().split(/\s+/)[0] || 'Bruno';
  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0]?.toLocaleUpperCase('pt-BR'))
    .join('') || 'B';
  const loadHome = useCallback(async () => {
    if (isLocal) {
      setHomeName(user?.name ?? 'Bruno');
      setProducts({ account: true, cards: true });
      setHomeLoading(false);
      setHomeError(null);
      return;
    }
    setHomeLoading(true);
    setHomeError(null);
    try {
      const dto = readRecord(await http.get<unknown>('/home'));
      setHomeName(readText(dto.nome) ?? user?.name ?? 'Cliente');
      setProducts({ account: readBoolean(dto.possuiConta) ?? true, cards: readBoolean(dto.possuiCartao) ?? true });
    } catch (cause) {
      setHomeError(cause instanceof Error ? cause.message : 'Não foi possível carregar a tela inicial.');
    } finally {
      setHomeLoading(false);
    }
  }, [http, isLocal, user?.name]);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const confirmSignOut = () => Alert.alert('Sair da conta?', 'Deseja realmente sair?', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Sair', style: 'destructive', onPress: () => void signOut() },
  ]);
  const goToTab = (tab: 'home' | 'account' | 'cards') => {
    if (tab === 'home') {
      navigation.navigate('Home');
    } else {
      navigation.navigate('Feature', { moduleId: tab });
    }
  };
  const openModule = (moduleId: string) => navigation.navigate('Feature', { moduleId });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primarySoft }]}>
        <View style={styles.topRow}>
          <BrandWordmark compact />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir Senior IA"
              onPress={() => navigation.navigate('Assistant')}
            >
              <Icon name="search" color={colors.onPrimarySoft} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notificações"
              onPress={() => Alert.alert('Notificações', 'Você não tem novas notificações.')}
            >
              <Icon name="notifications-none" color={colors.onPrimarySoft} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sair da conta"
              onPress={confirmSignOut}
              style={[styles.avatar, { borderColor: colors.accentLine }]}
            >
              <Text variant="bodyBold" style={{ color: colors.onPrimarySoft }}>{initials}</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.greeting}>
          <View style={styles.greetingCopy}>
            <Text variant="h1" adjustsFontSizeToFit numberOfLines={1} style={{ color: colors.text }}>Olá, {firstName}</Text>
            <Text variant="bodyLg" style={{ color: colors.textSecondary }}>Que bom te ver por aqui.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={valuesVisible ? 'Ocultar valores' : 'Mostrar valores'}
            onPress={toggleValues}
            style={styles.visibility}
          >
            <Icon
              name={valuesVisible ? 'visibility' : 'visibility-off'}
              size={32}
              color={colors.onPrimarySoft}
            />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir Senior IA"
          onPress={() => navigation.navigate('Assistant')}
          style={[styles.assistantPill, { backgroundColor: colors.surface, borderColor: colors.accentLine }]}
        >
          <Icon name="auto-awesome" size={18} color={colors.primary} />
          <View>
            <Text variant="bodyBold" style={{ color: colors.text }}>Senior IA</Text>
            <Text variant="caption" style={{ color: colors.textSecondary }}>assistente local · funciona offline</Text>
          </View>
        </Pressable>
        {isLocal ? (
          <Text style={[styles.demoNotice, { color: colors.textSecondary }]}>
            {isDemo ? 'Modo demonstração. Os dados são simulados.' : 'Conta local. Operações simuladas neste aparelho.'}
          </Text>
        ) : null}
      </View>

      <ScrollView
        style={styles.homeScroll}
        contentContainerStyle={styles.homeContent}
        showsVerticalScrollIndicator={false}
      >
        {homeLoading ? <LoadingState label="Carregando sua Home..." /> : null}
        {homeError ? <ErrorState message={homeError} onRetry={() => void loadHome()} /> : null}
        <View style={styles.shortcutSection}>
          <Text variant="bodyBold">Atalhos</Text>
          <ShortcutBar />
        </View>
        <View style={styles.moduleCards}>
          {waitingForLedger && ledger?.error ? (
            <ErrorState message={ledger.error} onRetry={ledger.retry} />
          ) : moduleRegistry.filter(({ id }) => (
            id === 'account' ? products.account : id === 'cards' ? products.cards : true
          )).map((module) => waitingForLedger && appConfig.enabledModules.includes(module.id) ? (
            <Card key={module.id} style={styles.loadingCard}>
              <SkeletonState label={module.id === 'account' ? 'Carregando saldo...' : 'Carregando cartão...'} />
            </Card>
          ) : (
            <HomeModuleCard
              key={module.id}
              moduleId={module.id}
              onPress={() => openModule(module.id)}
            />
          ))}
        </View>
      </ScrollView>
      <BottomTabBar activeTab="home" onPress={goToTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingTop: 10, paddingHorizontal: 24, paddingBottom: 10 },
  topRow: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18, flexShrink: 0 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 16 },
  greetingCopy: { flex: 1, gap: 4 },
  demoNotice: { marginTop: 6 },
  visibility: { width: 40, alignItems: 'center', justifyContent: 'center' },
  assistantPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  homeScroll: { flex: 1 },
  homeContent: { paddingHorizontal: 24, paddingTop: 14, paddingBottom: 16, gap: 12 },
  shortcutSection: { gap: 7 },
  loadingCard: { minHeight: 140, justifyContent: 'center' },
  unavailableCard: { minHeight: 88, padding: 16, justifyContent: 'center' },
  unavailableRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  moduleCards: { gap: 16 },
});
