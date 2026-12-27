import { useState } from 'react';
import { router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { AuthForm } from '@/components/auth/auth-form';
import { supabase } from '@/services/supabase';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function login() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) return setError(authError.message);
      router.replace('/');
    } catch {
      setError('Cannot reach Supabase. Check the project URL, internet connection, and whether the Supabase project is paused.');
    }
  }

  return <AuthForm title="Welcome back" subtitle="Sign in to manage your tutoring bookings." submitLabel="Sign in" email={email} password={password} error={error} onEmailChange={setEmail} onPasswordChange={setPassword} onSubmit={() => void login()} footer={<><ThemedText onPress={() => router.push('/auth/forgot-password')} style={{ color: '#9F174E', textAlign: 'center', marginTop: 8 }}>Forgot password?</ThemedText><ThemedText onPress={() => router.push('/auth/register')} style={{ color: '#9F174E', textAlign: 'center', marginTop: 12 }}>Create an account</ThemedText></>} />;
}
