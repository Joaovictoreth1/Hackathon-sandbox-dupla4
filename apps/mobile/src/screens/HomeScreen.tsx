import { appConfig, Button, Card, colors, Screen, ShortcutGrid, Text } from '@dupla4/core';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSession } from '../auth/AuthProvider';
import type { RootStackParamList } from '../../App';
import { moduleRegistry } from '../modules/registry';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, signOut } = useSession();

  return (
    <Screen scroll>
      <View style={styles.topBar}>
        <View style={styles.greeting}>
          <Text variant="caption">Bem-vindo(a),</Text>
          <Text variant="heading" adjustsFontSizeToFit numberOfLines={2}>{user?.name ?? 'Olá!'}</Text>
        </View>
        <Pressable onPress={() => void signOut()}><Text style={styles.signOut}>Sair</Text></Pressable>
      </View>
      <Card style={styles.welcome}>
        <Text variant="caption" style={styles.welcomeCaption}>SUA VIDA FINANCEIRA, MAIS SIMPLES</Text>
        <Text variant="heading" style={styles.welcomeText}>Tudo o que você precisa, em um só lugar.</Text>
      </Card>
      <Text variant="heading">Acesse seus produtos</Text>
      <ShortcutGrid>
        {moduleRegistry.map((module) => {
          const enabled = appConfig.enabledModules.includes(module.id);
          return (
            <Pressable
              key={module.id}
              accessibilityRole="button"
              onPress={() => navigation.navigate('Feature', { moduleId: module.id })}
              style={[styles.shortcut, !enabled && styles.shortcutDisabled]}
            >
              <Text style={styles.icon}>{module.icon}</Text>
              <Text style={styles.shortcutText}>{module.title}</Text>
              {!enabled ? <Text variant="caption">Indisponível</Text> : null}
            </Pressable>
          );
        })}
      </ShortcutGrid>
      <Text variant="heading">Novidades</Text>
      <Card>
        <Text>Uma experiência financeira feita para você.</Text>
        <Text variant="caption">Explore seus produtos e acompanhe tudo pelo app.</Text>
      </Card>
      <Button title="Ver minha conta" onPress={() => navigation.navigate('Feature', { moduleId: 'account' })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { flex: 1, marginRight: 16 },
  signOut: { color: colors.primary, fontWeight: '700' },
  welcome: { backgroundColor: colors.primary, padding: 24, minHeight: 170, justifyContent: 'center' },
  welcomeCaption: { color: '#CDE3D8', letterSpacing: 1 },
  welcomeText: { color: '#FFFFFF', maxWidth: 280 },
  shortcut: { width: '48%', minHeight: 122, padding: 16, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colors.border, gap: 8 },
  shortcutDisabled: { opacity: 0.55 },
  icon: { color: colors.primary, fontSize: 24 },
  shortcutText: { fontWeight: '700' },
});
