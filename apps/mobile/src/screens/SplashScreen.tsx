import { colors, Screen, Text } from '@dupla4/core';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export function SplashScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.centerBlock}>
          <View style={styles.logoMark}>
            <Text style={styles.logoMarkText}>PC</Text>
          </View>
          <Text variant="title" style={styles.brandTitle}>Portal do Cartão</Text>
          <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerLabel}>Credsystem</Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 48 },
  centerBlock: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkText: { color: colors.surface, fontSize: 28, fontWeight: '800' },
  brandTitle: { color: colors.primaryDark, fontSize: 26, fontWeight: '800' },
  loader: { marginTop: 12 },
  footer: { alignItems: 'center' },
  footerLabel: { color: colors.primaryDark, fontSize: 18, fontWeight: '700', letterSpacing: 0.5 },
});
