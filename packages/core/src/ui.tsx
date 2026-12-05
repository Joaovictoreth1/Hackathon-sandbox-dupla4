import type React from 'react';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  View,
  type TextProps,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import type { DomainShortcut } from './module';
import { colors, loginDesign, radii, spacing, typography } from './theme';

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
}: {
  children: React.ReactNode;
  scroll?: boolean;
  noPadding?: boolean;
}) {
  const content = (
    <View style={[styles.screenContent, scroll ? styles.screenScroll : styles.fill, noPadding && styles.noPadding]}>{children}</View>
  );
  return scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={styles.screen}
      contentContainerStyle={styles.screenScroll}
    >
      {content}
    </ScrollView>
  ) : (
    <View style={styles.screen}>{content}</View>
  );
}

export function Text({
  children,
  variant = 'body',
  style,
  ...props
}: {
  children: React.ReactNode;
  variant?: 'title' | 'heading' | 'body' | 'caption';
  style?: TextProps['style'];
} & Pick<TextProps, 'adjustsFontSizeToFit' | 'ellipsizeMode' | 'numberOfLines' | 'accessibilityLiveRegion'>) {
  return <NativeText {...props} style={[styles[variant], style]}>{children}</NativeText>;
}

export function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.onPrimary : colors.primaryDark} />
      ) : (
        <Text style={variant === 'primary' ? styles.buttonText : styles.buttonSecondaryText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function TextInput({
  error,
  label,
  ...props
}: TextInputProps & {
  error?: string;
  label?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.inputWrap}>
      {label ? <Text variant="caption" style={styles.inputLabel}>{label}</Text> : null}
      <NativeTextInput
        placeholderTextColor={colors.muted}
        {...props}
        onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
        style={[styles.input, props.style, focused && styles.inputFocused, error && styles.inputError]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function SkeletonState({ label }: { label: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={styles.skeleton}>
      <View style={styles.skeletonTitle} />
      <View style={styles.skeletonBar} />
      <View style={styles.skeletonBar} />
    </View>
  );
}

export function FeedbackBanner({
  message,
  variant = 'info',
}: {
  message: string;
  variant?: 'info' | 'error';
}) {
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, variant === 'error' ? styles.bannerError : styles.bannerInfo]}
    >
      <Text
        variant="caption"
        style={variant === 'error' ? styles.bannerErrorText : styles.bannerInfoText}
      >
        {message}
      </Text>
    </View>
  );
}

export function BrandWordmark({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  return (
    <View style={styles.brandRow}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.brandBadge, compact && styles.brandBadgeCompact]}>
        <Text style={[styles.brandBadgeText, compact && styles.brandBadgeTextCompact]}>S</Text>
      </View>
      <Text style={[styles.brandTitle, compact && styles.brandTitleCompact, onDark && styles.onDark]}>Senior Bank</Text>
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
            onPress={() => onSelect?.(shortcut)}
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

export function Card({ children, style, tone = 'plain' }: { children: React.ReactNode; style?: ViewStyle; tone?: 'plain' | 'night' | 'warm' | 'mint' }) {
  return <View style={[styles.card, styles[tone], style]}>{children}</View>;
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
  const content = (
    <View style={styles.listItem}>
      <View style={styles.listCopy}>
        <Text numberOfLines={1} ellipsizeMode="tail" style={styles.listTitle}>{title}</Text>
        {subtitle ? <Text variant="caption" style={styles.muted}>{subtitle}</Text> : null}
      </View>
      {trailing != null ? (
        <View style={styles.listTrailing}>
          {typeof trailing === 'string' || typeof trailing === 'number'
            ? <Text adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail" style={styles.listTrailingText}>{trailing}</Text>
            : trailing}
        </View>
      ) : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return (
    <View style={styles.state}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.state}>
      <FeedbackBanner message={message} variant="error" />
      <Button title="Tentar novamente" onPress={onRetry} variant="secondary" />
    </View>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.state}>
      <Text style={styles.muted}>{message}</Text>
    </View>
  );
}

export function ShortcutGrid({ children }: { children: React.ReactNode }) {
  return <View style={styles.shortcutGrid}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: spacing.lg, gap: spacing.md },
  fill: { flex: 1 },
  noPadding: { padding: 0 },
  screenScroll: { flexGrow: 1 },
  title: { color: colors.text, fontSize: typography.title, fontWeight: '800', letterSpacing: -1.3 },
  heading: { color: colors.text, fontSize: typography.heading, fontWeight: '700' },
  body: { color: colors.text, fontSize: typography.body },
  caption: { color: colors.muted, fontSize: typography.caption },
  button: {
    minHeight: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary,
  },
  buttonSecondary: { backgroundColor: colors.primaryLight },
  buttonText: { color: colors.onPrimary, fontSize: typography.body, fontWeight: '700' },
  buttonSecondaryText: { color: colors.primaryDark, fontSize: typography.body, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  inputWrap: { gap: spacing.xs },
  inputLabel: { color: colors.text, fontWeight: '600' },
  input: {
    minHeight: loginDesign.fieldHeight,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: loginDesign.fieldSize,
  },
  inputFocused: { borderColor: colors.brand },
  inputError: { borderColor: colors.danger, borderWidth: 1.5 },
  errorText: { color: colors.danger, fontSize: typography.caption, fontWeight: '600' },
  banner: {
    width: '100%',
    borderRadius: radii.lg,
    borderBottomLeftRadius: 5,
    padding: spacing.md,
  },
  bannerInfo: { backgroundColor: colors.infoBg },
  bannerError: { backgroundColor: colors.errorBg },
  bannerInfoText: { color: colors.infoText, fontSize: loginDesign.bodySize, lineHeight: loginDesign.bodyLineHeight },
  bannerErrorText: { color: colors.errorText, fontSize: loginDesign.bodySize, lineHeight: loginDesign.bodyLineHeight },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeCompact: { width: 32, height: 32, borderRadius: 10 },
  brandBadgeText: { color: colors.primary, fontSize: 20, fontWeight: '800' },
  brandBadgeTextCompact: { fontSize: 16 },
  brandTitle: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -1.2 },
  brandTitleCompact: { fontSize: 20, letterSpacing: -0.5 },
  onDark: { color: colors.onPrimary },
  shortcutSection: { gap: spacing.sm, backgroundColor: colors.surface, padding: spacing.md, borderRadius: 22, borderBottomLeftRadius: 8 },
  shortcutSectionTitle: { color: colors.text, fontSize: typography.label, fontWeight: '700' },
  shortcutStrip: { gap: spacing.sm, paddingVertical: 2 },
  shortcutPill: { width: 64, alignItems: 'center', gap: 6 },
  shortcutIconBox: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutIconText: { color: colors.primaryDark, fontSize: 20, fontWeight: '700' },
  shortcutLabel: { alignSelf: 'stretch', color: colors.text, fontSize: 12, textAlign: 'center', lineHeight: 15 },
  card: {
    borderRadius: 26,
    borderBottomLeftRadius: 8,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  plain: {},
  night: {
    backgroundColor: colors.night,
    borderColor: 'transparent',
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.night}, ${colors.nightEnd})`,
  },
  warm: {
    backgroundColor: colors.warm,
    borderColor: 'transparent',
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.warm}, ${colors.warmEnd})`,
  },
  mint: {
    backgroundColor: colors.mint,
    borderColor: 'transparent',
    experimental_backgroundImage: `linear-gradient(135deg, ${colors.mint}, ${colors.mintEnd})`,
  },
  listItem: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  listCopy: { flex: 1, gap: 2 },
  listTitle: { color: colors.text, fontSize: typography.label, fontWeight: '600' },
  listTrailing: { maxWidth: '50%', alignItems: 'flex-end' },
  listTrailingText: { fontSize: typography.label, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted },
  state: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: 22, borderBottomLeftRadius: 8 },
  skeleton: { gap: spacing.md, padding: spacing.lg, borderRadius: radii.md, backgroundColor: colors.surface },
  skeletonTitle: { width: '42%', height: 16, borderRadius: radii.sm, backgroundColor: colors.surfaceElevated },
  skeletonBar: { height: 32, borderRadius: radii.sm, backgroundColor: colors.surfaceElevated },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
