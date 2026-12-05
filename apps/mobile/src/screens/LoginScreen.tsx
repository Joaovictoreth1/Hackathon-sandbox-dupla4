import {
  appConfig,
  Button,
  colors,
  FeedbackBanner,
  HttpError,
  isValidCpf,
  loginDesign,
  maskCpf,
  Screen,
  spacing,
  Text,
  TextInput,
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
      setCpfError(loginDesign.invalidCpf);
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
      const invalidCredentials = error instanceof Error && (
        (error instanceof HttpError || appConfig.useMocks) && 'status' in error && error.status === 401
      );
      setAuthError(invalidCredentials
        ? loginDesign.invalidCredentials
        : error instanceof Error ? error.message : 'Não foi possível acessar sua conta.');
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
        <View style={styles.titleBlock}>
          <Text style={styles.heroTitle}>{loginDesign.title}</Text>
          <Text style={styles.subtitle}>{loginDesign.subtitle}</Text>
        </View>
        <View style={styles.form}>
          <TextInput
            accessibilityLabel="CPF"
            label={loginDesign.cpf}
            placeholder={loginDesign.cpfPlaceholder}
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
            label={loginDesign.password}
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
              <Text style={styles.linkText}>{loginDesign.forgot}</Text>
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
            <Button title={loginDesign.submit} onPress={submit} loading={loading} />
            <Button
              title={loginDesign.help}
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
                : loginDesign.security
          }
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titleBlock: { gap: spacing.xs, paddingTop: spacing.md },
  heroTitle: { color: colors.text, fontSize: loginDesign.titleSize, lineHeight: loginDesign.titleLineHeight, fontWeight: '700' },
  subtitle: { color: colors.text, fontSize: loginDesign.bodySize, lineHeight: loginDesign.bodyLineHeight },
  form: { gap: loginDesign.formGap, paddingTop: spacing.sm },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkTouch: { minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.primaryLink, fontWeight: '600', fontSize: 14 },
  actions: { gap: 10 },
});
