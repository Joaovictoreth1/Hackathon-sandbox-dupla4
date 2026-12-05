import type React from 'react';
import { createContext, useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  Vibration,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import type { DomainShortcut } from './module';
import { formatCurrency, formatDateLong } from './formatters';
import { Icon } from './icon';
import { useLedger } from './ledgerContext';
import { colors, radii, radius, spacing, typography, useTheme } from './theme';
import type { TypographyVariant } from './theme';

export const BANKING_SHORTCUTS: DomainShortcut[] = [
  { id: 'pagar', label: 'Pagar', icon: '▤' },
  { id: 'pix', label: 'PIX', icon: '❖' },
  { id: 'cartao-digital', label: 'Cartão\nDigital', icon: '▣', targetModule: 'cards' },
  { id: 'transferir', label: 'Transferir', icon: '⇄', targetModule: 'account' },
  { id: 'investir', label: 'Investir', icon: '↗' },
  { id: 'minha-fatura', label: 'Minha\nFatura', icon: '☰', targetModule: 'cards' },
  { id: 'gestao-cartao', label: 'Gestão do\nCartão', icon: '⚙', targetModule: 'cards' },
  { id: 'ajuda', label: 'Ajuda', icon: '?' },
];

export function Screen({
  children,
  scroll = false,
  noPadding = false,
  style,
  contentStyle,
  onLayout,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  noPadding?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { colors: themeColors } = useTheme();
  const screenStyle = [styles.screen, { backgroundColor: themeColors.background }, style];
  const contentStyles = [styles.screenContent, noPadding && styles.noPadding, contentStyle];

  return scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      onLayout={onLayout}
      style={screenStyle}
      contentContainerStyle={styles.screenGrowth}
    >
      <View style={contentStyles}>{children}</View>
    </ScrollView>
  ) : (
    <View style={screenStyle} onLayout={onLayout}>
      <View style={contentStyles}>{children}</View>
    </View>
  );
}

const legacyVariants: Record<'title' | 'heading' | 'caption', TypographyVariant> = {
  title: 'h1',
  heading: 'h2',
  caption: 'body',
};

export function Text({
  children,
  variant = 'body',
  style,
  ...props
}: {
  children: React.ReactNode;
  variant?: TypographyVariant | 'title' | 'heading' | 'caption';
  style?: object;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
  ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip';
  selectable?: boolean;
  accessibilityLiveRegion?: 'none' | 'polite' | 'assertive';
}) {
  const { colors } = useTheme();
  const typographyVariant = variant in legacyVariants
    ? legacyVariants[variant as keyof typeof legacyVariants]
    : variant as TypographyVariant;
  return (
    <NativeText
      {...props}
      style={[
        typography[typographyVariant],
        { color: colors.text },
        style,
      ]}
    >
      {children}
    </NativeText>
  );
}

export function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  leftIcon,
  style,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'soft' | 'outline' | 'secondary';
  leftIcon?: React.ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const appearance = variant === 'secondary' ? 'soft' : variant;
  const backgroundColor = appearance === 'primary'
    ? colors.primary
    : appearance === 'soft'
      ? colors.primarySoft
      : 'transparent';
  const foregroundColor = appearance === 'primary'
    ? colors.onPrimary
    : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ busy: loading, disabled: disabled || loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor, borderColor: appearance === 'primary' ? 'transparent' : colors.border },
        appearance === 'outline' && styles.buttonOutline,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregroundColor} />
      ) : (
        <>
          {leftIcon}
          <NativeText style={[typography.button, { color: foregroundColor }]}>{title}</NativeText>
        </>
      )}
    </Pressable>
  );
}

export function TextInput({
  label,
  error,
  helper,
  rightElement,
  containerStyle,
  inputContainerStyle,
  invalid = false,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string;
  invalid?: boolean;
  helper?: string;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputContainerStyle?: ViewStyle;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputWrap, containerStyle]}>
      {label ? <NativeText style={[typography.label, { color: colors.text }]}>{label}</NativeText> : null}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: invalid || error ? colors.dangerBorder : focused ? colors.primary : colors.inputBorder,
            backgroundColor: colors.inputBackground,
            borderWidth: focused && !invalid && !error ? 2 : 1,
          },
          inputContainerStyle,
        ]}
      >
        <NativeTextInput
          placeholderTextColor={colors.textSecondary}
          {...props}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[styles.input, { color: colors.text }, props.style]}
        />
        {rightElement}
      </View>
      {error ? (
        <NativeText style={[typography.helperError, { color: colors.danger }]}>{error}</NativeText>
      ) : helper ? (
        <NativeText style={[typography.body, { color: colors.textSecondary }]}>{helper}</NativeText>
      ) : null}
    </View>
  );
}

export function BrandWordmark({ compact = false }: { compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.brandRow}>
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={[styles.brandBadge, compact && styles.brandBadgeCompact, { backgroundColor: colors.primary }]}
      >
        <Text style={[styles.brandBadgeText, compact && styles.brandBadgeTextCompact, { color: colors.onPrimary }]}>S</Text>
      </View>
      <View style={styles.brandTitleContainer}>
        <Text
          style={[styles.brandTitle, compact && styles.brandTitleCompact, { color: colors.text }]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          Senior Bank
        </Text>
      </View>
    </View>
  );
}

export function ShortcutStrip({
  shortcuts = BANKING_SHORTCUTS,
  onSelect,
}: {
  shortcuts?: DomainShortcut[];
  onSelect?: (shortcut: DomainShortcut) => void;
}) {
  return (
    <View style={styles.shortcutSection}>
      <Text style={styles.shortcutSectionTitle}>Atalhos</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shortcutStrip}
      >
        {shortcuts.map((shortcut) => (
          <Pressable
            key={shortcut.id}
            accessibilityRole="button"
            accessibilityLabel={shortcut.label.replace(/\n/g, ' ')}
            onPress={() => pressShortcut(shortcut.label.replace(/\n/g, ' '), onSelect ? () => onSelect(shortcut) : undefined)}
            style={styles.shortcutPill}
          >
            <View style={styles.shortcutIconBox}>
              <Text style={styles.shortcutIconText}>{shortcut.icon}</Text>
            </View>
            <Text style={styles.shortcutLabel} numberOfLines={2}>
              {shortcut.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export function Card({
  children,
  style,
  backgroundColor,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  backgroundColor?: string;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: backgroundColor ?? colors.surface },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function ListItem({
  title,
  subtitle,
  trailing,
  onPress,
}: {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const content = (
    <View style={[styles.listItem, { borderBottomColor: colors.border }]}>
      <View style={styles.listCopy}>
        <Text variant="bodyLgBold" numberOfLines={1} ellipsizeMode="tail">{title}</Text>
        {subtitle ? <Text variant="body" style={{ color: colors.textSecondary }}>{subtitle}</Text> : null}
      </View>
      {trailing != null ? (
        <View style={styles.listTrailing}>
          {typeof trailing === 'string' || typeof trailing === 'number'
            ? <Text variant="bodyBold" numberOfLines={1} adjustsFontSizeToFit ellipsizeMode="tail" style={{ fontVariant: ['tabular-nums'] }}>{trailing}</Text>
            : trailing}
        </View>
      ) : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.state}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text variant="body" style={{ color: colors.textSecondary }}>{label}</Text>
    </View>
  );
}

export function SkeletonState({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={styles.skeleton}
    >
      <View style={[styles.skeletonTitle, { backgroundColor: colors.primarySoft }]} />
      <View style={[styles.skeletonBar, { backgroundColor: colors.primarySoft }]} />
      <View style={[styles.skeletonBar, { backgroundColor: colors.primarySoft }]} />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={styles.state}>
      <Icon name="error-outline" color={colors.danger} />
      <Text variant="bodyLg" style={{ color: colors.text }}>{message}</Text>
      <Button title="Tentar novamente" onPress={onRetry} variant="soft" />
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.state}>
      <Text variant="body" style={{ color: colors.textSecondary }}>{message}</Text>
    </View>
  );
}

export function FeedbackBanner({
  message,
  tone,
  icon,
}: {
  message: string;
  tone: 'info' | 'error';
  icon?: string;
}) {
  const { colors } = useTheme();
  const backgroundColor = tone === 'info' ? colors.infoBg : colors.dangerBg;
  const foregroundColor = tone === 'info' ? colors.onInfoBg : colors.onDangerBg;
  return (
    <View style={[styles.banner, { backgroundColor, borderColor: tone === 'error' ? colors.dangerBorder : colors.border }]}>
      <Icon
        name={icon ?? (tone === 'info' ? 'verified-user' : 'error-outline')}
        size={24}
        color={tone === 'info' ? colors.infoIcon : colors.onDangerBg}
      />
      <Text variant="bodyLg" style={[styles.bannerText, { color: foregroundColor }]}>{message}</Text>
    </View>
  );
}

export const SHORTCUTS = [
  { id: 'pay', label: 'Pagar', icon: 'attach-money' },
  { id: 'pix', label: 'PIX', icon: 'pix' },
  { id: 'digital-card', label: 'Cartão\nDigital', icon: 'credit-card' },
  { id: 'transfer', label: 'Transferir', icon: 'arrow-forward' },
  { id: 'invest', label: 'Investir', icon: 'trending-up' },
  { id: 'invoice', label: 'Minha\nFatura', icon: 'receipt-long' },
  { id: 'manage-card', label: 'Gestão do\nCartão', icon: 'settings' },
  { id: 'help', label: 'Ajuda', icon: 'help-outline' },
] as const;

type BankingShortcutId = (typeof SHORTCUTS)[number]['id'];

export function pressShortcut(label: string, action?: () => void) {
  if (Platform.OS === 'android') Vibration.vibrate(20);
  if (action) {
    action();
  } else {
    Alert.alert(label, 'Esta opção estará disponível em breve.');
  }
}

export function ShortcutBar({
  actions,
}: {
  actions?: Partial<Record<BankingShortcutId, () => void>>;
}) {
  const { colors } = useTheme();
  const ledger = useLedger();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.shortcutBar}
    >
      {SHORTCUTS.map((shortcut) => (
        <Pressable
          key={shortcut.id}
          accessibilityRole="button"
          accessibilityLabel={shortcut.label.replace(/\n/g, ' ')}
          onPress={() => pressShortcut(
            shortcut.label.replace(/\n/g, ' '),
            actions?.[shortcut.id] ?? (ledger ? () => ledger.open(shortcut.id) : undefined),
          )}
          style={({ pressed }) => [styles.shortcutItem, pressed && styles.shortcutPressed]}
        >
          <View style={[styles.shortcutButton, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
            <Icon name={shortcut.icon} size={spacing.shortcutIcon} color={colors.onPrimarySoft} />
          </View>
          <Text variant="body" style={styles.shortcutLabel} numberOfLines={2}>{shortcut.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function ScreenHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.screenHeader}>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack} style={styles.headerBack}>
        <Icon name="chevron-left" color={colors.text} />
      </Pressable>
      <Text variant="h3" style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

export function BottomTabBar({
  activeTab,
  onPress,
}: {
  activeTab: 'home' | 'account' | 'cards';
  onPress: (tab: 'home' | 'account' | 'cards') => void;
}) {
  const { colors } = useTheme();
  const tabs = [
    { id: 'home' as const, title: 'Home', icon: 'home' },
    { id: 'account' as const, title: 'Conta', icon: 'account-balance-wallet' },
    { id: 'cards' as const, title: 'Cartão', icon: 'credit-card' },
  ];
  return (
    <View style={[styles.bottomTabs, { backgroundColor: colors.surface }]}>
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="button"
            accessibilityLabel={tab.title}
            accessibilityState={{ selected: active }}
            onPress={() => onPress(tab.id)}
            style={[styles.bottomTab, active && { backgroundColor: colors.primarySoft, borderRadius: radius.tag }]}
          >
            <Icon name={tab.icon} size={24} color={active ? colors.primary : colors.muted} />
            <Text variant={active ? 'bodyBold' : 'body'} style={{ color: active ? colors.primary : colors.muted }}>
              {tab.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface TransactionListItem {
  id: string;
  data: string | null;
  descricao: string;
  categoria?: string | null;
  valor: number | null;
  tipo?: 'credito' | 'debito' | null;
}

function transactionIcon(category: string): string {
  const normalized = category.toLocaleLowerCase('pt-BR');
  if (normalized.includes('pix')) return 'pix';
  if (normalized.includes('restaurante')) return 'restaurant';
  if (normalized.includes('combustível') || normalized.includes('combustivel')) return 'local-gas-station';
  if (normalized.includes('farmácia') || normalized.includes('farmacia')) return 'local-pharmacy';
  if (normalized.includes('netflix') || normalized.includes('stream')) return 'live-tv';
  if (normalized.includes('serviço') || normalized.includes('servico')) return 'miscellaneous-services';
  return 'receipt-long';
}

export function TransactionList({ items }: { items: TransactionListItem[] }) {
  const { colors } = useTheme();
  const formatAmount = useAmountFormatter();
  const groups = new Map<string, TransactionListItem[]>();
  for (const item of items) {
    const groupLabel = formatDateLong(item.data);
    groups.set(groupLabel, [...(groups.get(groupLabel) ?? []), item]);
  }

  return (
    <View style={styles.transactionList}>
      {Array.from(groups, ([date, groupItems]) => (
        <View key={date}>
          <Text variant="bodyBold" style={styles.transactionDate}>{date}</Text>
          {groupItems.map((item) => {
            const category = item.categoria ?? 'Movimentação';
            const isCredit = item.tipo === 'credito' || (item.tipo == null && (item.valor ?? 0) > 0);
            const amount = formatAmount(item.valor, (value) => value === null
              ? '—'
              : `${isCredit ? '+' : '-'}${formatCurrency(Math.abs(value))}`);
            return (
              <View key={item.id}>
                <View style={styles.transactionRow}>
                  <Icon name={transactionIcon(category)} size={18} color={colors.onPrimarySoft} />
                  <View style={styles.transactionCopy}>
                    <Text variant="body" numberOfLines={1} ellipsizeMode="tail">{category}</Text>
                    <Text variant="bodyLgBold" numberOfLines={1} ellipsizeMode="tail">{item.descricao}</Text>
                  </View>
                  <Text
                    variant="amount"
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[styles.transactionAmount, { color: isCredit ? colors.success : colors.text }]}
                  >
                    {amount}
                  </Text>
                </View>
                <View style={[styles.transactionDivider, { backgroundColor: colors.primarySoft }]} />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const ValueVisibilityContext = createContext({ visible: true, toggle: () => {} });
const hiddenAmount = 'R$ ••••';

export function ValueVisibilityProvider({
  visible,
  children,
}: {
  visible?: boolean;
  children: React.ReactNode;
}) {
  const [localVisible, setLocalVisible] = useState(true);
  return (
    <ValueVisibilityContext.Provider value={{
      visible: visible ?? localVisible,
      toggle: () => setLocalVisible((current) => !current),
    }}>
      {children}
    </ValueVisibilityContext.Provider>
  );
}

export function useValueVisibility() {
  return useContext(ValueVisibilityContext);
}

export function useAmountFormatter() {
  const { visible } = useValueVisibility();
  return (value: number | null, formatter = formatCurrency) =>
    visible ? formatter(value) : hiddenAmount;
}

export function AmountText({
  value,
  visible,
  onToggle,
  variant = 'h2',
  style,
  formatter = formatCurrency,
}: {
  value: number | null;
  visible?: boolean;
  onToggle?: () => void;
  variant?: TypographyVariant;
  style?: object;
  formatter?: (value: number | null) => string;
}) {
  const { colors } = useTheme();
  const { visible: inheritedVisibility } = useValueVisibility();
  const isVisible = visible ?? inheritedVisibility;
  return (
    <View style={styles.amountContainer}>
      <Text variant={variant} style={[{ fontVariant: ['tabular-nums'] }, style]} adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail">
        {isVisible ? formatter(value).replace(/\u00a0/g, '') : hiddenAmount}
      </Text>
      {onToggle ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isVisible ? 'Ocultar valores' : 'Mostrar valores'}
          onPress={onToggle}
        >
          <Icon name={isVisible ? 'visibility' : 'visibility-off'} size={32} color={colors.onPrimarySoft} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ShortcutGrid({ children }: { children: React.ReactNode }) {
  return <View style={styles.shortcutGrid}>{children}</View>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: spacing.buttonHeight,
    borderWidth: 1,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.buttonHorizontal,
  },
  buttonOutline: { borderWidth: 1 },
  disabled: { opacity: 0.55 },
  screen: { flex: 1 },
  screenContent: { flexGrow: 1, padding: spacing.screen, gap: spacing.lg },
  screenGrowth: { flexGrow: 1 },
  noPadding: { padding: 0 },
  inputWrap: { gap: spacing.labelGap },
  inputContainer: {
    height: spacing.fieldHeight,
    paddingHorizontal: spacing.fieldHorizontal,
    borderWidth: 1,
    borderRadius: radius.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    height: '100%',
    padding: 0,
    fontFamily: typography.input.fontFamily,
    fontSize: typography.input.fontSize,
    lineHeight: typography.input.lineHeight,
  },
  card: {
    borderRadius: radius.card,
    padding: spacing.cardPadding,
    gap: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.lineTranslucent,
  },
  listItem: {
    minHeight: spacing.listRowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: 1,
  },
  listCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  listTrailing: { maxWidth: '55%', alignItems: 'flex-end' },
  state: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  skeleton: { width: '100%', gap: spacing.md, padding: spacing.xl },
  skeletonTitle: { width: '48%', height: 16, borderRadius: radius.full, opacity: 0.65 },
  skeletonBar: { width: '100%', height: 16, borderRadius: radius.full, opacity: 0.65 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1, minWidth: 0 },
  brandTitleContainer: { flexShrink: 1, minWidth: 0 },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeCompact: { width: 32, height: 32, borderRadius: 10 },
  brandBadgeText: { fontSize: 20, fontFamily: 'Manrope_800ExtraBold' },
  brandBadgeTextCompact: { fontSize: 16 },
  brandTitle: { fontSize: 20, fontFamily: 'Manrope_800ExtraBold', letterSpacing: -0.6, flexShrink: 1 },
  brandTitleCompact: { fontSize: 15 },
  brandSubtitle: { color: colors.muted, fontSize: typography.label.fontSize },
  shortcutSection: { gap: spacing.sm },
  shortcutSectionTitle: { color: colors.muted, fontSize: typography.label.fontSize, fontFamily: 'Manrope_700Bold', letterSpacing: 1.2, textTransform: 'uppercase' },
  shortcutStrip: { gap: 12, paddingVertical: 2 },
  shortcutPill: { width: 72, alignItems: 'center', gap: 6 },
  shortcutIconBox: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceTint,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutIconText: { color: colors.primaryDark, fontSize: 20, fontFamily: 'Manrope_700Bold' },
  listTitle: { color: colors.text, fontSize: typography.label.fontSize, fontFamily: 'Manrope_600SemiBold' },
  listTrailingText: { fontSize: typography.label.fontSize, fontFamily: 'Manrope_700Bold', color: colors.text },
  muted: { color: colors.muted },
  banner: {
    minHeight: spacing.bannerHeight,
    borderRadius: radius.banner,
    padding: spacing.sm,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bannerText: { flex: 1 },
  shortcutLabel: { alignSelf: 'stretch', textAlign: 'center', fontSize: 12, lineHeight: 15 },
  shortcutBar: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  shortcutItem: { width: 88, alignItems: 'center', gap: spacing.xs, flexShrink: 0 },
  shortcutPressed: { opacity: 0.72 },
  shortcutButton: {
    width: spacing.shortcutSize,
    height: spacing.shortcutSize,
    borderRadius: radius.button,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenHeader: {
    height: spacing.headerHeight + 24,
    paddingTop: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBack: {
    position: 'absolute',
    left: 0,
    width: spacing.headerHeight,
    height: '100%',
    justifyContent: 'center',
  },
  headerTitle: { textAlign: 'center' },
  bottomTabs: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.lg,
  },
  bottomTab: { alignItems: 'center', justifyContent: 'center', gap: spacing.xs, flex: 1, paddingVertical: 8 },
  transactionList: { marginHorizontal: -spacing.screen },
  transactionDate: { paddingTop: spacing.xl, paddingHorizontal: spacing.screen, paddingBottom: spacing.xs },
  transactionRow: {
    height: spacing.listRowHeight - 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screen,
    gap: spacing.sm,
  },
  transactionCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  transactionAmount: { maxWidth: '45%' },
  transactionDivider: { height: 1, width: '100%' },
  amountContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
