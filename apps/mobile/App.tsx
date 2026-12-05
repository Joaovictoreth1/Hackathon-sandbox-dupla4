import { createNavigationContainerRef, NavigationContainer, StackActions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { NotoSans_400Regular, NotoSans_500Medium } from '@expo-google-fonts/noto-sans';
import { initialWindowMetrics, SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@dupla4/core';
import type { LedgerShortcut } from '@dupla4/core';
import { AuthProvider, useSession } from './src/auth/AuthProvider';
import { CreateAccountScreen } from './src/screens/CreateAccountScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ModuleScreen } from './src/screens/ModuleScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { LedgerProvider } from './src/screens/LedgerProvider';
import { LedgerScreen } from './src/screens/LedgerScreen';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  CreateAccount: undefined;
  Home: undefined;
  Feature: { moduleId: string; routeName?: string };
  Operation: { shortcut: LedgerShortcut };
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
    : user && user.id !== 'restored-user' ? `api:${user.id}` : null;
  return (
    <NavigationContainer ref={navigation}>
      <LedgerProvider key={owner ?? 'no-wallet'} owner={owner} isDemo={isDemo || isRegisteredProfile}
        isRegisteredProfile={isRegisteredProfile} open={openOperation}>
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
      </LedgerProvider>
    </NavigationContainer>
  );
}

function AppContent() {
  const { scheme, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
    NotoSans_400Regular,
    NotoSans_500Medium,
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar
        style={scheme === 'dark' ? 'light' : 'dark'}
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
