import { Button, FeedbackBanner, maskCpf, Screen, Text, TextInput, useTheme, validateProfile } from '@dupla4/core';
import type { ProfileCredentials } from '@dupla4/core';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import type { RootStackParamList } from '../../App';
import { useSession } from '../auth/AuthProvider';
import { LoginKeyboardAvoidingView } from './LoginKeyboardAvoidingView';

export function CreateAccountScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'CreateAccount'>) {
  const { createAccount } = useSession();
  const { colors } = useTheme();
  const [form, setForm] = useState<ProfileCredentials>({ name: '', cpf: '', password: '', confirmation: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [compact, setCompact] = useState(false);
  const pending = useRef(false);
  const update = (key: keyof ProfileCredentials, value: string) => {
    setError('');
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  async function submit() {
    if (pending.current) return;
    setError('');
    try {
      validateProfile(form);
      Keyboard.dismiss();
      pending.current = true;
      setBusy(true);
      await createAccount(form);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível criar a conta.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <LoginKeyboardAvoidingView>
      <Screen scroll contentStyle={compact ? styles.compact : styles.content}
        onLayout={({ nativeEvent }) => setCompact(nativeEvent.layout.height < 520)}>
        <Pressable accessibilityRole="link" disabled={busy} onPress={navigation.goBack} style={styles.back}>
          <Text variant="link" style={{ color: colors.link }}>Voltar para o login</Text>
        </Pressable>
        <View style={styles.heading}>
          <Text variant={compact ? 'h2' : 'h1'}>Criar conta</Text>
          {!compact && <Text>Conta local de simulação, disponível apenas neste aparelho.</Text>}
        </View>
        {error ? <FeedbackBanner tone="error" message={error} /> : null}
        <TextInput label="Nome completo" accessibilityLabel="Nome completo" value={form.name} onChangeText={(value) => update('name', value)}
          autoComplete="name" autoCapitalize="words" maxLength={50} editable={!busy} />
        <TextInput label="CPF" accessibilityLabel="CPF" value={form.cpf} onChangeText={(value) => update('cpf', maskCpf(value))}
          keyboardType="numeric" maxLength={14} editable={!busy} />
        <TextInput label="Senha" accessibilityLabel="Senha" value={form.password} onChangeText={(value) => update('password', value)}
          secureTextEntry autoComplete="new-password" maxLength={128} editable={!busy} />
        <TextInput label="Confirmar senha" accessibilityLabel="Confirmar senha" value={form.confirmation} onChangeText={(value) => update('confirmation', value)}
          secureTextEntry autoComplete="new-password" maxLength={128} editable={!busy} onSubmitEditing={() => void submit()} />
        <Button title="Criar minha conta" loading={busy} onPress={() => void submit()} />
      </Screen>
    </LoginKeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14 },
  compact: { gap: 4, paddingTop: 6, paddingBottom: 8 },
  heading: { gap: 4 },
  back: { alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' },
});
