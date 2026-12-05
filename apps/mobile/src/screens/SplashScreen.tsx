import { colors, Screen, Text } from '@dupla4/core';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export function SplashScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.logo}><Text style={styles.logoText}>d4</Text></View>
        <Text variant="title">Dupla4</Text>
        <Text style={styles.subtitle}>Seu banco, do seu jeito.</Text>
        <ActivityIndicator color={colors.primary} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  logo: { width: 72, height: 72, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.primary, fontSize: 28, fontWeight: '800' },
  subtitle: { color: colors.muted },
});
