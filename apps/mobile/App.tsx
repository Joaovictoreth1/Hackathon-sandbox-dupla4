import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import { Figtree_400Regular, Figtree_600SemiBold, Figtree_700Bold } from '@expo-google-fonts/figtree';
import { NotoSans_400Regular, NotoSans_500Medium } from '@expo-google-fonts/noto-sans';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@dupla4/core';
import { AuthProvider, useSession } from './src/auth/AuthProvider';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ModuleScreen } from './src/screens/ModuleScreen';
import { SplashScreen } from './src/screens/SplashScreen';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Home: undefined;
  Feature: { moduleId: string; routeName?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { token, isRestoring, splashComplete, completeSplash } = useSession();

  useEffect(() => {
    const timer = setTimeout(completeSplash, 1500);
    return () => clearTimeout(timer);
  }, [completeSplash]);

  if (isRestoring || !splashComplete) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {token ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Feature" component={ModuleScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function AppContent() {
  const { scheme } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_700Bold,
    NotoSans_400Regular,
    NotoSans_500Medium,
  });

  return (
    <>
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
        <SplashScreen />
      )}
    </>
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
