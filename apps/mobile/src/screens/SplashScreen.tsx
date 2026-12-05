import { Screen, useTheme } from '@dupla4/core';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';

export function SplashScreen() {
  const { scheme, colors } = useTheme();
  const portalLogo = scheme === 'dark'
    ? require('../../assets/brand/portal-logo-white.png')
    : require('../../assets/brand/portal-logo.png');
  const credsystemLogo = scheme === 'dark'
    ? require('../../assets/brand/credsystem-dark.png')
    : require('../../assets/brand/credsystem.png');

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.fullscreen}>
        <Image
          accessibilityLabel="Portal do cartão"
          source={portalLogo}
          resizeMode="contain"
          style={styles.portalLogo}
        />
        <ActivityIndicator
          accessibilityLabel="Carregando"
          color={colors.textSecondary}
          size={80}
          style={styles.spinner}
        />
        <Image
          accessibilityLabel="Credsystem"
          source={credsystemLogo}
          resizeMode="contain"
          style={styles.credsystemLogo}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 0, gap: 0 },
  fullscreen: { flex: 1, position: 'relative' },
  portalLogo: {
    position: 'absolute',
    top: '32.8%',
    width: 249,
    height: 73,
    alignSelf: 'center',
  },
  spinner: {
    position: 'absolute',
    top: '48.4%',
    alignSelf: 'center',
  },
  credsystemLogo: {
    position: 'absolute',
    bottom: 70,
    width: 150,
    height: 44,
    alignSelf: 'center',
  },
});
