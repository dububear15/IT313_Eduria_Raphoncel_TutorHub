import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { BookingProvider } from '@/context/booking-context';
import { AuthProvider, useAuth } from '@/context/auth-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <BookingProvider>
          <RootNavigator />
        </BookingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { session, isLoading } = useAuth();

  // Keep the navigator from redirecting before Supabase restores its session.
  if (isLoading) return <AnimatedSplashOverlay />;

  return (
    <>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Protected guard={Boolean(session)} redirectTo="index">
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="sessions/[id]" options={{ title: 'Session details' }} />
        </Stack.Protected>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ title: 'Sign in' }} />
        <Stack.Screen name="auth/register" options={{ title: 'Register' }} />
          <Stack.Screen name="auth/forgot-password" options={{ title: 'Forgot password' }} />
          <Stack.Screen name="auth/reset-password" options={{ title: 'Reset password' }} />
      </Stack>
    </>
  );
}
