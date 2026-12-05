import { colors } from '@dupla4/core';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Image, StyleSheet, View } from 'react-native';

const portalLogo = require('../../../../packages/core-design-system/portal-do-cartao.png');
const credsystemLogo = require('../../../../packages/core-design-system/credsystem.png');

export function SplashScreen({ ready, onFinish }: { ready: boolean; onFinish: () => void }) {
  const reveal = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let active = true;
    const animation = Animated.timing(reveal, { toValue: ready ? 0 : 1, duration: ready ? 220 : 380, useNativeDriver: true });
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!active) return;
      if (reduced) {
        if (ready) onFinish();
      } else {
        if (!ready) reveal.setValue(0);
        animation.start(({ finished }) => {
          if (finished && active && ready) onFinish();
        });
      }
    });
    return () => {
      active = false;
      animation.stop();
    };
  }, [onFinish, ready, reveal]);

  return (
    <View style={styles.screen}>
      <Animated.View style={[styles.content, { opacity: reveal, transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}>
        <Image source={portalLogo} style={styles.logo} accessibilityLabel="Portal do Cartão" />
        <View style={styles.loader}><ActivityIndicator color={colors.accent} size="large" accessibilityLabel="Iniciando" /></View>
      </Animated.View>
      <Animated.Image source={credsystemLogo} style={[styles.footer, { opacity: reveal }]} accessibilityLabel="Credsystem" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, alignItems: 'center' },
  content: { position: 'absolute', top: '33%', alignItems: 'center', gap: 44 },
  logo: { width: 249, height: 73, resizeMode: 'contain' },
  loader: { width: 80, height: 80, justifyContent: 'center' },
  footer: { position: 'absolute', bottom: '8%', width: 150, height: 44, resizeMode: 'contain' },
});
