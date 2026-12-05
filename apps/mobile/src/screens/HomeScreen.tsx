import {
  appConfig,
  Button,
  Card,
  colors,
  ErrorState,
  LoadingState,
  readRecord,
  readText,
  Screen,
  spacing,
  Text,
  useHttp,
} from '@dupla4/core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';
import type { RootStackParamList } from '../../App';
import { moduleRegistry } from '../modules/registry';

interface HomeSummary {
  nome: string;
  possuiCartao: boolean;
  possuiConta: boolean;
}

const SHORTCUTS = [
  'Pagar',
  'Cartão Digital',
  'PIX',
  'Transferir',
  'Investir',
  'Gestão do Cartão',
  'Minha Fatura',
  'Ajuda',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, signOut } = useSession();
  const http = useHttp();
  const [summary, setSummary] = useState<HomeSummary>({
    nome: user?.name ?? 'Cliente',
    possuiCartao: true,
    possuiConta: true,
  });
  const [loading, setLoading] = useState(!appConfig.useMocks);
  const [error, setError] = useState<string | null>(null);
  const [hideValues, setHideValues] = useState(false);

  const loadHome = useCallback(async () => {
    if (appConfig.useMocks) {
      setSummary({
        nome: user?.name ?? 'Bruno',
        possuiCartao: true,
        possuiConta: true,
      });
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const raw = await http.get<unknown>('/home');
      const dto = readRecord(raw);
      setSummary({
        nome: readText(dto.nome) ?? user?.name ?? 'Cliente',
        possuiCartao: typeof dto.possuiCartao === 'boolean' ? dto.possuiCartao : true,
        possuiConta: typeof dto.possuiConta === 'boolean' ? dto.possuiConta : true,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar sua tela inicial.');
    } finally {
      setLoading(false);
    }
  }, [http, user?.name]);

  useEffect(() => {
    void loadHome();
  }, [loadHome]);

  const openModule = (moduleId: string) => {
    navigation.navigate('Feature', { moduleId });
  };

  return (
    <View style={styles.root}>
      <Screen scroll>
        <View style={styles.heroBanner}>
          <View style={styles.heroTopRow}>
            <Text style={styles.brandBadge}>Portal do Cartão</Text>
            <View style={styles.heroActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hideValues ? 'Mostrar valores' : 'Ocultar valores'}
                onPress={() => setHideValues((current) => !current)}
                style={styles.pillButton}
              >
                <Text style={styles.pillButtonText}>{hideValues ? 'Mostrar' : 'Ocultar'}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.pillButton}>
                <Text style={styles.pillButtonText}>Sair</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.greetingRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(summary.nome)}</Text>
            </View>
            <View style={styles.greetingCopy}>
              <Text variant="title" style={styles.greetingTitle} adjustsFontSizeToFit numberOfLines={1}>
                Olá, {summary.nome}
              </Text>
              <Text style={styles.greetingSubtitle}>Que bom te ver por aqui.</Text>
            </View>
          </View>
        </View>

        {loading ? <LoadingState label="Carregando seus dados..." /> : null}
        {error ? <ErrorState message={error} onRetry={loadHome} /> : null}

        <Text style={styles.sectionTitle}>Atalhos</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shortcutsRow}>
          {SHORTCUTS.map((label) => (
            <View key={label} style={styles.shortcutItem}>
              <View style={styles.shortcutCircle}>
                <Text style={styles.shortcutCircleText}>{label.slice(0, 2).toUpperCase()}</Text>
              </View>
              <Text variant="caption" style={styles.shortcutLabel} numberOfLines={2}>{label}</Text>
            </View>
          ))}
        </ScrollView>

        {moduleRegistry.map((module) => {
          const enabled = appConfig.enabledModules.includes(module.id);
          const availableByApi =
            module.id === 'cards' ? summary.possuiCartao : module.id === 'account' ? summary.possuiConta : true;
          if (!availableByApi) return null;

          if (module.id === 'cards') {
            return (
              <Pressable
                key={module.id}
                accessibilityRole="button"
                onPress={() => openModule(module.id)}
                style={!enabled ? styles.disabledCard : undefined}
              >
                <Card style={styles.productCard}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.productTitle}>{module.title}</Text>
                    <Text style={styles.chevron}>›</Text>
                  </View>
                  <Text variant="caption" style={styles.productCaption}>
                    {enabled ? 'Consulte fatura aberta, limite disponível e movimentações' : 'Módulo desabilitado'}
                  </Text>
                  <View style={styles.cardButtonsRow}>
                    <View style={styles.halfBtn}>
                      <Button title="Pagar fatura" onPress={() => openModule(module.id)} />
                    </View>
                    <View style={styles.halfBtn}>
                      <Button title="Parcelar fatura" onPress={() => openModule(module.id)} variant="outline" />
                    </View>
                  </View>
                </Card>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={module.id}
              accessibilityRole="button"
              onPress={() => openModule(module.id)}
              style={!enabled ? styles.disabledCard : undefined}
            >
              <Card style={styles.productCard}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.productTitle}>Conta corrente</Text>
                  <Text style={styles.chevron}>›</Text>
                </View>
                <Text style={styles.productHighlight}>
                  {hideValues ? 'R$ •••••' : 'Ver saldo e lançamentos'}
                </Text>
                <View style={styles.divider} />
                <Text variant="caption" style={styles.productCaption}>
                  {enabled ? 'Toque para abrir o módulo Minha Conta' : 'Módulo desabilitado'}
                </Text>
              </Card>
            </Pressable>
          );
        })}
      </Screen>

      <View style={styles.bottomNav}>
        <Pressable accessibilityRole="button" style={styles.navItem} onPress={() => void loadHome()}>
          <Text style={styles.navItemActive}>Home</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.navItem} onPress={() => openModule('account')}>
          <Text style={styles.navItemLabel}>Conta</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.navItem} onPress={() => openModule('cards')}>
          <Text style={styles.navItemLabel}>Cartão</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  heroBanner: {
    backgroundColor: colors.primaryLight,
    borderRadius: 20,
    padding: spacing.md,
    gap: spacing.md,
  },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandBadge: { color: colors.primaryDark, fontSize: 15, fontWeight: '800' },
  heroActions: { flexDirection: 'row', gap: 8 },
  pillButton: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillButtonText: { color: colors.primaryDark, fontSize: 13, fontWeight: '700' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primaryDark, fontSize: 15, fontWeight: '800' },
  greetingCopy: { flex: 1, gap: 2 },
  greetingTitle: { color: colors.primaryDark, fontSize: 26, fontWeight: '700' },
  greetingSubtitle: { color: colors.primaryDark, fontSize: 15 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  shortcutsRow: { gap: 12, paddingVertical: 4 },
  shortcutItem: { width: 72, alignItems: 'center', gap: 6 },
  shortcutCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutCircleText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
  shortcutLabel: { color: colors.text, textAlign: 'center', fontSize: 12 },
  productCard: { backgroundColor: colors.primaryLight, borderColor: colors.primaryLight, padding: 18, gap: 10 },
  disabledCard: { opacity: 0.55 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  chevron: { color: colors.primaryDark, fontSize: 22, fontWeight: '700' },
  productHighlight: { color: colors.text, fontSize: 20, fontWeight: '700' },
  productCaption: { color: colors.primaryDark },
  divider: { height: 1, backgroundColor: colors.primaryBorder },
  cardButtonsRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  halfBtn: { flex: 1 },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: colors.primaryLight,
    borderTopWidth: 1,
    borderTopColor: colors.primaryBorder,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 36 },
  navItemActive: { color: colors.primaryDark, fontSize: 14, fontWeight: '800' },
  navItemLabel: { color: colors.primaryDark, fontSize: 14, fontWeight: '500' },
});
