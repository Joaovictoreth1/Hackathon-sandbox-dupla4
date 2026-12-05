import {
  appConfig,
  BrandWordmark,
  Card,
  colors,
  ErrorState,
  FeedbackBanner,
  formatSensitiveCurrency,
  LoadingState,
  radii,
  readBoolean,
  readNumber,
  readRecord,
  readText,
  ShortcutStrip,
  spacing,
  Text,
  typography,
  useHttp,
} from '@dupla4/core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Vibration, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';
import type { RootStackParamList } from '../../App';
import { moduleRegistry } from '../modules/registry';

interface HomeSummary {
  nome: string;
  possuiConta: boolean;
  possuiCartao: boolean;
  accountBalance: number | null;
  accountLimit: number | null;
  cardName: string;
  cardOpenInvoice: number | null;
  cardAvailableLimit: number | null;
}

const DEMO_SUMMARY: HomeSummary = {
  nome: 'Bruno',
  possuiConta: true,
  possuiCartao: true,
  accountBalance: 1500,
  accountLimit: 22,
  cardName: 'Cartão Skala',
  cardOpenInvoice: 259.9,
  cardAvailableLimit: 1200,
};

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, isDemo, signOut } = useSession();
  const http = useHttp();
  const [summary, setSummary] = useState<HomeSummary | null>(isDemo ? DEMO_SUMMARY : null);
  const [loading, setLoading] = useState(!isDemo);
  const [error, setError] = useState<string | null>(null);
  const [valuesVisible, setValuesVisible] = useState(true);

  const loadHome = useCallback(async () => {
    if (isDemo) {
      setSummary({ ...DEMO_SUMMARY, nome: user?.name ?? DEMO_SUMMARY.nome });
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await http.get<unknown>('/home');
      const dto = readRecord(payload);
      const possuiConta = readBoolean(dto.possuiConta) ?? true;
      const possuiCartao = readBoolean(dto.possuiCartao) ?? true;

      let accountBalance: number | null = null;
      let accountLimit: number | null = null;
      let cardName = 'Meu Cartão';
      let cardOpenInvoice: number | null = null;
      let cardAvailableLimit: number | null = null;

      const [accountRes, cardsRes] = await Promise.all([
        possuiConta ? http.get<unknown>('/contas').catch(() => undefined) : Promise.resolve(undefined),
        possuiCartao ? http.get<unknown>('/cartoes').catch(() => undefined) : Promise.resolve(undefined),
      ]);

      const accObj = Array.isArray(accountRes) ? readRecord(accountRes[0]) : readRecord(accountRes);
      const accId = readText(accObj.id);
      if (accId) {
        const balanceRes = await http
          .get<unknown>(`/contas/${encodeURIComponent(accId)}/saldo`)
          .catch(() => undefined);
        const balDto = readRecord(balanceRes);
        accountBalance = readNumber(balDto.saldo);
        accountLimit = readNumber(balDto.Limite) ?? readNumber(balDto.limite);
      }

      const firstCard = Array.isArray(cardsRes) ? readRecord(cardsRes[0]) : readRecord(cardsRes);
      const cardId = readText(firstCard.id);
      if (cardId) {
        const cardDetailRes = await http
          .get<unknown>(`/cartoes/${encodeURIComponent(cardId)}`)
          .catch(() => undefined);
        const detail = readRecord(cardDetailRes);
        cardName = `Cartão ${readText(detail.nomeCartao) ?? readText(firstCard.nome) ?? 'Credsystem'}`;
        cardAvailableLimit = readNumber(detail.limiteDisponivel);
        const fatura = readRecord(detail.faturaAtual);
        const gastos = Array.isArray(fatura.gastos) ? fatura.gastos : [];
        cardOpenInvoice =
          readNumber(fatura.valor) ??
          (gastos.length
            ? gastos.reduce((sum, item) => sum + (readNumber(readRecord(item).valor) ?? 0), 0)
            : null);
      }

      setSummary({
        nome: readText(dto.nome) ?? user?.name ?? 'Cliente',
        possuiConta,
        possuiCartao,
        accountBalance,
        accountLimit,
        cardName,
        cardOpenInvoice,
        cardAvailableLimit,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar a tela inicial.');
    } finally {
      setLoading(false);
    }
  }, [http, isDemo, user?.name]);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const openModule = (moduleId: string) => {
    Vibration.vibrate(20);
    navigation.navigate('Feature', { moduleId });
  };

  const accountEnabled = appConfig.enabledModules.includes('account');
  const cardsEnabled = appConfig.enabledModules.includes('cards');

  return (
    <View style={styles.root}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Card tone="night" style={styles.heroHeader}>
          <View style={styles.topBar}>
            <BrandWordmark compact onDark />
            <View style={styles.topBarActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={valuesVisible ? 'Ocultar valores' : 'Mostrar valores'}
                onPress={() => setValuesVisible((current) => !current)}
                style={styles.headerChip}
              >
                <Text style={styles.headerChipText}>{valuesVisible ? 'Ocultar' : 'Mostrar'}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void signOut()}
                style={styles.headerChip}
              >
                <Text style={styles.headerChipText}>Sair</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.greeting}>
            <Text style={styles.greetingTitle} adjustsFontSizeToFit numberOfLines={1}>
              {summary ? `Olá, ${summary.nome}` : 'Olá!'}
            </Text>
            <Text style={styles.greetingSubtitle}>Que bom te ver por aqui.</Text>
          </View>
        </Card>

        <View style={styles.body}>
          {isDemo ? <FeedbackBanner variant="info" message="Modo demonstração. Os dados são simulados." /> : null}
          {loading ? <LoadingState label="Carregando sua Home..." /> : null}
          {error ? <ErrorState message={error} onRetry={() => void loadHome()} /> : null}

          <ShortcutStrip
            onSelect={(shortcut) => {
              if (shortcut.targetModule) {
                openModule(shortcut.targetModule);
              }
            }}
          />

          {summary?.possuiConta ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir Minha Conta"
              onPress={() => openModule('account')}
              style={[!accountEnabled && styles.disabledCard]}
            >
              <Card tone="warm" style={styles.productCard}>
                <View style={styles.productHeader}>
                  <Text style={styles.productTitle}>Conta corrente</Text>
                  <Text style={styles.productAction}>
                    {accountEnabled ? 'Acessar ›' : 'Indisponível'}
                  </Text>
                </View>
                <View style={styles.metricBlock}>
                  <Text variant="caption" style={styles.metricLabel}>Saldo</Text>
                  <Text style={styles.metricValue} adjustsFontSizeToFit numberOfLines={1}>
                    {formatSensitiveCurrency(summary.accountBalance, valuesVisible)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.inlineRow}>
                  <Text variant="caption" style={styles.metricLabel}>Limite disponível</Text>
                  <Text style={styles.inlineValue} adjustsFontSizeToFit numberOfLines={1}>
                    {formatSensitiveCurrency(summary.accountLimit, valuesVisible)}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ) : null}

          {summary?.possuiCartao ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir Meus Cartões"
              onPress={() => openModule('cards')}
              style={[!cardsEnabled && styles.disabledCard]}
            >
              <Card tone="mint" style={styles.productCard}>
                <View style={styles.productHeader}>
                  <View>
                    <Text style={styles.productTitle}>{summary.cardName}</Text>
                    <Text variant="caption" style={styles.metricLabel}>Anuidade Bonificada</Text>
                  </View>
                  <Text style={styles.productAction}>
                    {cardsEnabled ? 'Acessar ›' : 'Indisponível'}
                  </Text>
                </View>
                <View style={styles.metricBlock}>
                  <Text variant="caption" style={styles.metricLabel}>Fatura aberta</Text>
                  <Text style={styles.metricValue} adjustsFontSizeToFit numberOfLines={1}>
                    {formatSensitiveCurrency(summary.cardOpenInvoice, valuesVisible)}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.inlineRow}>
                  <Text variant="caption" style={styles.metricLabel}>Limite disponível</Text>
                  <Text style={styles.inlineValue} adjustsFontSizeToFit numberOfLines={1}>
                    {formatSensitiveCurrency(summary.cardAvailableLimit, valuesVisible)}
                  </Text>
                </View>
              </Card>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <Pressable accessibilityRole="button" style={styles.navItem}>
          <Text style={[styles.navIcon, styles.navActive]}>⌂</Text>
          <Text style={[styles.navLabel, styles.navActive]}>Home</Text>
        </Pressable>
        {moduleRegistry.map((module) => (
          <Pressable
            key={module.id}
            accessibilityRole="button"
            accessibilityLabel={module.title}
            onPress={() => openModule(module.id)}
            style={styles.navItem}
          >
            <Text style={styles.navIcon}>{module.icon}</Text>
            <Text style={styles.navLabel}>{module.id === 'account' ? 'Conta' : 'Cartão'}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xl },
  heroHeader: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    borderBottomLeftRadius: radii.xl,
    borderBottomRightRadius: radii.xl,
  },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  topBarActions: { flexDirection: 'row', gap: spacing.xs },
  headerChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
  },
  headerChipText: { color: colors.primaryDark, fontWeight: '700', fontSize: 12 },
  greeting: { gap: 2 },
  greetingTitle: { color: colors.onPrimary, fontSize: 38, letterSpacing: -1.8, fontWeight: '800' },
  greetingSubtitle: { color: colors.onPrimary, fontSize: typography.body },
  body: { padding: spacing.lg, gap: spacing.md },
  productCard: { padding: 20, gap: 12 },
  disabledCard: { opacity: 0.55 },
  productHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  productTitle: { color: colors.text, fontSize: typography.label, fontWeight: '700' },
  productAction: { color: colors.brand, fontSize: 13, fontWeight: '700' },
  metricBlock: { gap: 2 },
  metricLabel: { color: colors.text },
  metricValue: { color: colors.text, fontSize: typography.value, fontWeight: '700' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  inlineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inlineValue: { maxWidth: '54%', color: colors.text, fontSize: typography.body, fontWeight: '700' },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceTint,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-around',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  navItem: { alignItems: 'center', gap: 2, minWidth: 64 },
  navIcon: { color: colors.primaryDark, fontSize: 18 },
  navLabel: { color: colors.primaryDark, fontSize: 12, fontWeight: '500' },
  navActive: { color: colors.text, fontWeight: '700' },
});
