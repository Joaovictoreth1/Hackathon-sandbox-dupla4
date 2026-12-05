import { createNavigationContainerRef, NavigationContainer, StackActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { initialWindowMetrics, SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme, ValueVisibilityProvider } from '@dupla4/core';
import type { LedgerShortcut } from '@dupla4/core';
import { AuthProvider, useSession } from './src/auth/AuthProvider';
import { CreateAccountScreen } from './src/screens/CreateAccountScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ModuleScreen } from './src/screens/ModuleScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { LedgerProvider } from './src/screens/LedgerProvider';
import { LedgerScreen } from './src/screens/LedgerScreen';
import { AssistantScreen } from './src/screens/AssistantScreen';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  CreateAccount: undefined;
  Home: undefined;
  Feature: { moduleId: string; routeName?: string };
  Operation: { shortcut: LedgerShortcut };
  Assistant: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigation = createNavigationContainerRef<RootStackParamList>();
const openOperation = (shortcut: LedgerShortcut) => {
  if (navigation.isReady()) navigation.dispatch(StackActions.push('Operation', { shortcut }));
};

function AppNavigator() {
  const { token, user, isDemo, isRegisteredProfile, isRestoring, splashComplete, completeSplash } = useSession();
  const { colors } = useTheme();
  const [showSplash, setShowSplash] = useState(true);
  const dismissSplash = useCallback(() => setShowSplash(false), []);

  useEffect(() => {
    const timer = setTimeout(completeSplash, 1500);
    return () => clearTimeout(timer);
  }, [completeSplash]);

  if (showSplash) {
    return <SplashScreen ready={!isRestoring && splashComplete} onFinish={dismissSplash} />;
  }

  const owner = isDemo ? 'demo' : isRegisteredProfile && user ? `profile:${user.id}`
    : user ? `api:${user.id}` : null;
  return (
    <NavigationContainer ref={navigation}>
      <LedgerProvider key={owner ?? 'no-wallet'} owner={owner} isDemo={isDemo || isRegisteredProfile}
        isRegisteredProfile={isRegisteredProfile} open={openOperation}>
        <ValueVisibilityProvider>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: 'fade',
            }}
          >
            {token ? (
              <>
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="Assistant" component={AssistantScreen} />
                <Stack.Screen name="Feature" component={ModuleScreen} />
                <Stack.Screen name="Operation" component={LedgerScreen} />
              </>
            ) : (
              <>
                <Stack.Screen name="Login">
                  {({ navigation: stack }) => <LoginScreen onCreateAccount={() => stack.navigate('CreateAccount')} />}
                </Stack.Screen>
                <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
              </>
            )}
          </Stack.Navigator>
        </ValueVisibilityProvider>
      </LedgerProvider>
    </NavigationContainer>
  );
}

function AppContent() {
  const { colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar
        style="light"
        backgroundColor="transparent"
        translucent
      />
      {fontsLoaded || fontError ? (
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      ) : (
        <SplashScreen ready={false} onFinish={() => undefined} />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <AppContent />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
