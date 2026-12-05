import { BrandWordmark, Card, colors } from '@dupla4/core';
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
      <Card tone="night" style={styles.panel}>
        <Animated.View style={[styles.content, { opacity: reveal, transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}>
          <BrandWordmark onDark />
          <ActivityIndicator color={colors.accent} size="large" accessibilityLabel="Iniciando" />
          <View style={styles.partners}>
            <Image source={portalLogo} style={styles.portal} accessibilityLabel="Portal do Cartão" />
            <Image source={credsystemLogo} style={styles.credsystem} accessibilityLabel="Credsystem" />
          </View>
        </Animated.View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: 16 },
  panel: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: 36 },
  partners: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  portal: { width: 102, height: 30, resizeMode: 'contain' },
  credsystem: { width: 82, height: 24, resizeMode: 'contain' },
});
