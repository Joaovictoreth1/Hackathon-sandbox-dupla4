import {
  appConfig,
  BrandWordmark,
  Button,
  Card,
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
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';

const portalLogo = require('../../../../packages/core-design-system/portal-do-cartao.png');
const credsystemLogo = require('../../../../packages/core-design-system/credsystem.png');

export function LoginScreen() {
  const { signIn, enterDemo } = useSession();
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
    if (!isValidCpf(cpf)) {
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
      setAuthError(error instanceof HttpError && error.status === 0
        ? 'Não foi possível conectar à API. Tente novamente ou entre na demonstração.'
        : invalidCredentials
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
        <Card tone="night" style={styles.brandPanel}>
          <BrandWordmark onDark />
          <View style={styles.partners}>
            <Image source={portalLogo} style={styles.portal} accessibilityLabel="Portal do Cartão" />
            <Image source={credsystemLogo} style={styles.credsystem} accessibilityLabel="Credsystem" />
          </View>
        </Card>
        <View style={styles.titleBlock}>
          <Text style={styles.heroTitle}>{loginDesign.title}</Text>
          <Text style={styles.subtitle}>{loginDesign.subtitle}</Text>
        </View>
        <View style={styles.form}>
          {authError ? <FeedbackBanner message={authError} variant="error" /> : null}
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
        <Button title="Entrar na demonstração" onPress={enterDemo} variant="secondary" disabled={loading} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  titleBlock: { gap: spacing.xs, paddingTop: spacing.md },
  brandPanel: { gap: spacing.md, padding: spacing.md },
  partners: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  portal: { width: 102, height: 30, resizeMode: 'contain' },
  credsystem: { width: 82, height: 24, resizeMode: 'contain' },
  heroTitle: { color: colors.text, fontSize: 40, lineHeight: 45, fontWeight: '800', letterSpacing: -1.8 },
  subtitle: { color: colors.text, fontSize: loginDesign.bodySize, lineHeight: loginDesign.bodyLineHeight },
  form: { gap: loginDesign.formGap, paddingTop: spacing.sm },
  linksRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkTouch: { minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.primaryLink, fontWeight: '600', fontSize: 14 },
  actions: { gap: 10 },
});
