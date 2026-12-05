import { appConfig, Button, Card, colors, isValidCpf, maskCpf, Screen, Text, TextInput } from '@dupla4/core';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';

export function LoginScreen() {
  const { signIn } = useSession();
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [cpfError, setCpfError] = useState('');
  const [authError, setAuthError] = useState('');

  const submit = async () => {
    setAuthError('');
    const isMockTestCpf = appConfig.useMocks && cpf.replace(/\D/g, '') === '00000000000';
    if (!isValidCpf(cpf) && !isMockTestCpf) {
      setCpfError('Informe um CPF válido.');
      return;
    }
    setCpfError('');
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
    <Screen>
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
        />
        <TextInput
          accessibilityLabel="Senha"
          placeholder="Senha"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />
        {authError ? <Text style={styles.error}>{authError}</Text> : null}
        <Button title="Acessar minha conta" onPress={submit} loading={loading} />
        <Text variant="caption" style={styles.help}>Seus dados são protegidos com segurança.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flex: 1, justifyContent: 'center', gap: 12 },
  subtitle: { color: colors.muted },
  form: { gap: 16, marginBottom: 24 },
  error: { color: colors.danger },
  help: { textAlign: 'center' },
});
