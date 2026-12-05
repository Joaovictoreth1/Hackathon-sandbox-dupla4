import type React from 'react';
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
import { colors, spacing, typography } from './theme';

export function Screen({ children, scroll = false }: { children: React.ReactNode; scroll?: boolean }) {
  const content = <View style={[styles.screenContent, scroll ? styles.grow : styles.fill]}>{children}</View>;
  return scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.screen} contentContainerStyle={styles.grow}>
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
      style={[styles.button, variant === 'secondary' && styles.buttonSecondary, (disabled || loading) && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.surface : colors.primary} />
      ) : (
        <Text style={variant === 'primary' ? styles.buttonText : styles.buttonSecondaryText}>{title}</Text>
      )}
    </Pressable>
  );
}

export function TextInput({
  error,
  ...props
}: TextInputProps & {
  error?: string;
}) {
  return (
    <View style={styles.inputWrap}>
      <NativeTextInput
        placeholderTextColor={colors.muted}
        {...props}
        style={[styles.input, props.style, error ? styles.inputError : undefined]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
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
        <Text numberOfLines={1} ellipsizeMode="tail">{title}</Text>
        {subtitle ? <Text variant="caption" style={styles.muted}>{subtitle}</Text> : null}
      </View>
      {trailing != null ? (
        <View style={styles.listTrailing}>
          {typeof trailing === 'string' || typeof trailing === 'number'
            ? <Text adjustsFontSizeToFit numberOfLines={1} ellipsizeMode="tail">{trailing}</Text>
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
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.state}>
      <Text style={styles.errorText}>{message}</Text>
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
  grow: { flexGrow: 1 },
  fill: { flex: 1 },
  title: { color: colors.text, fontSize: typography.title, fontWeight: '700' },
  heading: { color: colors.text, fontSize: typography.heading, fontWeight: '700' },
  body: { color: colors.text, fontSize: typography.body },
  caption: { color: colors.muted, fontSize: typography.caption },
  button: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md, backgroundColor: colors.primary },
  buttonSecondary: { backgroundColor: colors.primaryLight },
  buttonText: { color: colors.surface, fontSize: typography.body, fontWeight: '700' },
  buttonSecondaryText: { color: colors.primary, fontSize: typography.body, fontWeight: '700' },
  disabled: { opacity: 0.55 },
  inputWrap: { gap: spacing.xs },
  input: { minHeight: 54, paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface, color: colors.text },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger },
  card: { borderRadius: 18, padding: spacing.md, backgroundColor: colors.surface, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
  listItem: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  listCopy: { flex: 1, minWidth: 0, gap: spacing.xs },
  listTrailing: { maxWidth: '55%', alignItems: 'flex-end' },
  muted: { color: colors.muted },
  state: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
