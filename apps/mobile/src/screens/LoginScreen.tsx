import { appConfig, Button, Card, colors, isValidCpf, maskCpf, Screen, Text, TextInput } from '@dupla4/core';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../auth/AuthProvider';

export function LoginScreen() {
  const { signIn } = useSession();
  const { top } = useSafeAreaInsets();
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
      setCpfError('Informe um CPF válido.');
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
      setAuthError(error instanceof Error ? error.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding" keyboardVerticalOffset={Platform.OS === 'android' ? top : 0}>
      <Screen scroll>
        <View style={styles.header}>
          <Text variant="title">Olá, que bom ter você aqui.</Text>
          <Text style={styles.subtitle}>Acesse sua conta com segurança.</Text>
        </View>
        <Card style={styles.form}>
          <Text variant="heading">Entrar</Text>
          <TextInput
            accessibilityLabel="CPF"
            placeholder="CPF"
            keyboardType="numeric"
            value={cpf}
            onChangeText={(value) => { setCpf(maskCpf(value)); setCpfError(''); }}
            error={cpfError}
            maxLength={14}
            editable={!loading}
          />
          <TextInput
            accessibilityLabel="Senha"
            placeholder="Senha"
            secureTextEntry={!passwordVisible}
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
            editable={!loading}
          />
          <Pressable accessibilityRole="button" onPress={() => setPasswordVisible((visible) => !visible)} style={styles.toggle}>
            <Text style={styles.toggleText}>{passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}</Text>
          </Pressable>
          {authError ? <Text accessibilityLiveRegion="polite" style={styles.error}>{authError}</Text> : null}
          <Button title="Acessar minha conta" onPress={submit} loading={loading} />
          <Text variant="caption" style={styles.help}>Seus dados são protegidos com segurança.</Text>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexGrow: 1, justifyContent: 'center', gap: 12 },
  subtitle: { color: colors.muted },
  form: { gap: 16, marginBottom: 24 },
  error: { color: colors.danger },
  toggle: { alignSelf: 'flex-end', minHeight: 48, justifyContent: 'center' },
  toggleText: { color: colors.primary, fontWeight: '700' },
  help: { textAlign: 'center' },
});
