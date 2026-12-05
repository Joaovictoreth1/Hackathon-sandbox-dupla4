import { Screen, Text, useTheme } from '@dupla4/core';
import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
} from 'react-native';

export function SplashScreen({
  ready,
  onFinish,
}: {
  ready: boolean;
  onFinish: () => void;
}) {
  const { scheme, colors } = useTheme();
  const reveal = useRef(new Animated.Value(1)).current;
  const portalLogo = scheme === 'dark'
    ? require('../../assets/brand/portal-logo-white.png')
    : require('../../assets/brand/portal-logo.png');
  const credsystemLogo = scheme === 'dark'
    ? require('../../assets/brand/credsystem-dark.png')
    : require('../../assets/brand/credsystem.png');

  useEffect(() => {
    let active = true;
    const animation = Animated.timing(reveal, {
      toValue: ready ? 0 : 1,
      duration: ready ? 220 : 380,
      useNativeDriver: true,
    });
    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reducedMotion) => {
        if (!active) return;
        if (reducedMotion) {
          if (ready) {
            reveal.setValue(0);
            onFinish();
          } else {
            reveal.setValue(1);
          }
          return;
        }
        if (!ready) reveal.setValue(0);
        animation.start(({ finished }) => {
          if (finished && active && ready) onFinish();
        });
      });
    return () => {
      active = false;
      animation.stop();
    };
  }, [onFinish, ready, reveal]);

  return (
    <Screen contentStyle={styles.content}>
      <Animated.View
        style={[
          styles.fullscreen,
          {
            opacity: reveal,
            transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
          },
        ]}
      >
        <Text variant="h1" style={styles.brand}>Senior Bank</Text>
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
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 0, gap: 0 },
  fullscreen: { flex: 1, position: 'relative' },
  brand: { position: 'absolute', top: '24%', alignSelf: 'center' },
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
