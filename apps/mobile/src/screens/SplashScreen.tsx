import { BrandWordmark, colors, Screen, Text } from '@dupla4/core';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export function SplashScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <BrandWordmark />
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
      <View style={styles.footer}>
        <Text variant="caption" style={styles.footerBrand}>CREDSYSTEM</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  footer: { alignItems: 'center', paddingBottom: 16 },
  footerBrand: { color: colors.primaryDark, fontWeight: '800', letterSpacing: 2.5 },
});
