import {
  appConfig,
  BrandWordmark,
  Button,
  colors,
  FeedbackBanner,
  isValidCpf,
  maskCpf,
  Screen,
  spacing,
  Text,
  TextInput,
  typography,
} from '@dupla4/core';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';

export function LoginScreen() {
  const { signIn } = useSession();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cpfError, setCpfError] = useState('');
  const [authError, setAuthError] = useState('');
  const [helpVisible, setHelpVisible] = useState(false);

  const submit = async () => {
    if (loading) return;
    setAuthError('');
    const digits = cpf.replace(/\D/g, '');
    const allowsSandboxDigits = appConfig.useMocks || appConfig.baseUrl.includes('sandbox');
    if (!isValidCpf(cpf) && !(allowsSandboxDigits && digits.length === 11)) {
      setCpfError('CPF inválido');
      return;
    }
    setCpfError('');
    if (!password) {
      setAuthError('Informe sua senha para continuar.');
      return;
    }
    setLoading(true);
    try {
      await signIn(cpf, password);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'CPF ou senha inválidos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Screen scroll>
        <View style={styles.brandHeader}>
          <BrandWordmark compact />
        </View>
        <View style={styles.titleBlock}>
          <Text style={styles.heroTitle}>Bem-vindo!</Text>
          <Text style={styles.subtitle}>Acesse sua conta para continuar.</Text>
        </View>
        <View style={styles.form}>
          <TextInput
            accessibilityLabel="CPF"
            label="CPF"
            placeholder="000.000.000-00"
            keyboardType="numeric"
            value={cpf}
            onChangeText={(value) => {
              setCpf(maskCpf(value));
              setCpfError('');
              setAuthError('');
            }}
            error={cpfError}
            maxLength={14}
            editable={!loading}
          />
          <TextInput
            accessibilityLabel="Senha"
            label="Senha"
            placeholder="Digite sua senha"
            secureTextEntry={!passwordVisible}
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setAuthError('');
            }}
            onSubmitEditing={submit}
            editable={!loading}
          />
          <View style={styles.linksRow}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setHelpVisible((current) => !current)}
              style={styles.linkTouch}
            >
              <Text style={styles.linkText}>Esqueci minha senha</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setPasswordVisible((visible) => !visible)}
              style={styles.linkTouch}
            >
              <Text style={styles.linkText}>
                {passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}
              </Text>
            </Pressable>
          </View>
          {authError ? <FeedbackBanner message={authError} variant="error" /> : null}
          <View style={styles.actions}>
            <Button title="Entrar" onPress={submit} loading={loading} />
            <Button
              title="Ajuda"
              onPress={() => setHelpVisible((current) => !current)}
              variant="secondary"
            />
          </View>
        </View>
        <FeedbackBanner
          variant="info"
          message={
            helpVisible
              ? 'Precisa de suporte? Utilize seu CPF cadastrado no Portal do Cartão Credsystem ou fale com nossa central.'
              : appConfig.useMocks
                ? 'Modo demonstração ativo. Utilize as credenciais de teste do README para navegar.'
                : 'Seus dados são protegidos com criptografia de ponta a ponta.'
          }
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  brandHeader: { paddingTop: spacing.xs },
  titleBlock: { gap: spacing.xs, paddingTop: spacing.md },
  heroTitle: { color: colors.text, fontSize: typography.hero, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: colors.text, fontSize: typography.body },
  form: { gap: spacing.md, paddingTop: spacing.sm },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkTouch: { minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.primaryLink, fontWeight: '600', fontSize: 14 },
  actions: { gap: 10 },
});
