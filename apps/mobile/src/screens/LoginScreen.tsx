import { Button, colors, FeedbackBanner, maskCpf, Screen, Text, TextInput } from '@dupla4/core';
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
  const [showHelp, setShowHelp] = useState(false);

  const submit = async () => {
    if (loading) return;
    setAuthError('');
    const digits = cpf.replace(/\D/g, '');
    if (digits.length !== 11) {
      setCpfError('CPF inválido');
      return;
    }
    setCpfError('');
    if (!password) {
      setAuthError('Informe sua senha.');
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
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Screen scroll>
        <View style={styles.header}>
          <Text variant="title" style={styles.welcomeTitle}>Bem-vindo!</Text>
          <Text style={styles.subtitle}>Acesse sua conta para continuar.</Text>
        </View>

        {authError ? <FeedbackBanner variant="error" message={authError} /> : null}

        <FeedbackBanner
          variant="info"
          message="Seus dados estão protegidos com criptografia e segurança avançada."
        />

        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>CPF</Text>
            <TextInput
              accessibilityLabel="CPF"
              placeholder="000.000.000-00"
              keyboardType="numeric"
              value={cpf}
              onChangeText={(value) => {
                setCpf(maskCpf(value));
                setCpfError('');
              }}
              error={cpfError}
              maxLength={14}
              editable={!loading}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              accessibilityLabel="Senha"
              placeholder="Senha"
              secureTextEntry={!passwordVisible}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={submit}
              editable={!loading}
            />
            <View style={styles.passwordRow}>
              <Pressable accessibilityRole="button" onPress={() => setShowHelp((current) => !current)}>
                <Text style={styles.linkText}>Esqueci minha senha</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setPasswordVisible((visible) => !visible)}
                style={styles.toggle}
              >
                <Text style={styles.linkText}>{passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}</Text>
              </Pressable>
            </View>
          </View>

          {showHelp ? (
            <FeedbackBanner
              variant="info"
              message="Em caso de dúvida sobre seu acesso, entre em contato com a central Credsystem."
            />
          ) : null}

          <View style={styles.actions}>
            <Button title="Entrar" onPress={submit} loading={loading} />
            <Button title="Ajuda" onPress={() => setShowHelp((current) => !current)} variant="secondary" />
          </View>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { gap: 8, paddingTop: 16, paddingBottom: 8 },
  welcomeTitle: { color: colors.text, fontSize: 34, fontWeight: '700' },
  subtitle: { color: colors.text, fontSize: 16 },
  form: { gap: 16, marginTop: 8, marginBottom: 24 },
  fieldGroup: { gap: 6 },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  passwordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  toggle: { minHeight: 44, justifyContent: 'center' },
  linkText: { color: colors.primaryLink, fontSize: 15, fontWeight: '600' },
  actions: { gap: 12, marginTop: 8 },
});
