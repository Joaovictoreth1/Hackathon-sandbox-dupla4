import {
  appConfig,
  BrandWordmark,
  Button,
  FeedbackBanner,
  HttpError,
  Icon,
  isValidCpf,
  maskCpf,
  Screen,
  Text,
  TextInput,
  useTheme,
} from '@dupla4/core';
import { useState } from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSession } from '../auth/AuthProvider';
import { LoginKeyboardAvoidingView } from './LoginKeyboardAvoidingView';

export function LoginScreen() {
  const { signIn, enterDemo } = useSession();
  const { colors } = useTheme();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cpfError, setCpfError] = useState('');
  const [authError, setAuthError] = useState('');

  const submit = async () => {
    if (loading) return;
    setAuthError('');
    const isMockTestCpf = appConfig.useMocks && cpf.replace(/\D/g, '') === '00000000000';
    if (!isValidCpf(cpf) && !isMockTestCpf) {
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
      Keyboard.dismiss();
      const { code, status } = error as { code?: string; status?: number };
      const isCredentialError = code === 'INVALID_CREDENTIALS'
        || code === 'UNAUTHORIZED'
        || status === 401
        || (error instanceof Error && /cpf ou senha inválidos/i.test(error.message));
      if (isCredentialError) {
        setAuthError('CPF ou senha inválidos');
        setPassword('');
      } else if ((error instanceof HttpError && error.status === 0) || code === 'NETWORK_ERROR') {
        setAuthError('Não foi possível conectar à API. Tente novamente ou entre na demonstração.');
      } else {
        setAuthError(error instanceof Error ? error.message : 'Não foi possível entrar. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const hasCredentialError = authError === 'CPF ou senha inválidos';

  return (
    <LoginKeyboardAvoidingView>
      <Screen scroll contentStyle={styles.screenContent}>
        <View style={styles.heading}>
          <BrandWordmark compact />
          <Text variant="display">Bem-vindo!</Text>
          <Text variant="bodyLg">Acesse sua conta para continuar.</Text>
        </View>

        {authError ? (
          <View style={styles.errorBanner}>
            <FeedbackBanner message={authError} tone="error" />
          </View>
        ) : null}

        <View style={[styles.form, authError ? styles.formAfterError : styles.formDefault]}>
          <TextInput
            accessibilityLabel="CPF"
            label="CPF"
            keyboardType="numeric"
            value={cpf}
            onChangeText={(value) => {
              setCpf(maskCpf(value));
              setCpfError('');
              setAuthError('');
            }}
            error={cpfError || (hasCredentialError ? 'CPF inválido' : '')}
            invalid={Boolean(cpfError || hasCredentialError)}
            maxLength={14}
            editable={!loading}
            inputContainerStyle={styles.cpfInput}
          />
          <TextInput
            accessibilityLabel="Senha"
            label="Senha"
            secureTextEntry={!passwordVisible}
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setAuthError('');
            }}
            onSubmitEditing={submit}
            editable={!loading}
            containerStyle={styles.passwordField}
            inputContainerStyle={styles.passwordInput}
            rightElement={password ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}
                onPress={() => setPasswordVisible((visible) => !visible)}
                disabled={loading}
              >
                <Icon
                  name={passwordVisible ? 'visibility-off' : 'visibility'}
                  size={24}
                  color={colors.onPrimarySoft}
                />
              </Pressable>
            ) : undefined}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert('Esqueci minha senha', 'Entre em contato com a central de atendimento.')}
            style={styles.forgotPassword}
          >
            <Text variant="link" style={{ color: colors.link }}>Esqueci minha senha</Text>
          </Pressable>
          <View style={styles.buttons}>
            <Button
              title="Entrar"
              accessibilityLabel="Acessar minha conta"
              onPress={submit}
              loading={loading}
            />
            <Button
              title="Precisa de ajuda?"
              onPress={() => Alert.alert('Precisa de ajuda?', 'Entre em contato com a central de atendimento.')}
              variant="soft"
              leftIcon={<Icon name="feedback" size={16} color={colors.onPrimarySoft} />}
            />
            <Button title="Entrar na demonstração" onPress={enterDemo} variant="soft" disabled={loading} />
          </View>
        </View>

        <View style={styles.spacer} />
        <View style={styles.footer}>
          <FeedbackBanner
            message="Seus dados estão protegidos com criptografia e segurança avançada."
            tone="info"
            icon="verified-user"
          />
        </View>
      </Screen>
    </LoginKeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 36,
    gap: 0,
  },
  heading: { gap: 4 },
  errorBanner: { marginTop: 46 },
  form: { gap: 0 },
  formDefault: { marginTop: 48 },
  formAfterError: { marginTop: 25 },
  cpfInput: { marginTop: 5 },
  passwordField: { marginTop: 26 },
  passwordInput: { marginTop: 3 },
  forgotPassword: { alignSelf: 'center', marginTop: 25 },
  buttons: { gap: 8, marginTop: 21 },
  spacer: { flex: 1, minHeight: 24 },
  footer: { marginHorizontal: 10, width: '91.5%' },
});
