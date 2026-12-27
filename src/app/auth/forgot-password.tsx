import { useState } from 'react';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/services/supabase';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendReset() {
    setMessage(null);
    setError(null);
    if (!email.trim()) return setError('Enter the email used for your TutorHub account.');
    try {
      const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/auth/reset-password` : Linking.createURL('auth/reset-password');
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) return setError(resetError.message);
      setMessage('Reset link sent. Check your email and open the link to choose a new password.');
    } catch {
      setError('Unable to send the reset email. Check your connection and try again.');
    }
  }

  return <View style={styles.container}><ThemedText style={styles.brand}>TutorHub</ThemedText><ThemedText type="subtitle">Forgot password?</ThemedText><ThemedText themeColor="textSecondary">Enter your email and we’ll send you a secure reset link.</ThemedText><TextInput accessibilityLabel="Email" autoCapitalize="none" keyboardType="email-address" onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#A77B8C" style={styles.input} value={email} />{error && <ThemedText style={styles.error}>{error}</ThemedText>}{message && <ThemedText style={styles.success}>{message}</ThemedText>}<Pressable onPress={() => void sendReset()} style={styles.button}><ThemedText style={styles.buttonText}>Send reset link</ThemedText></Pressable><Pressable onPress={() => router.back()}><ThemedText style={styles.back}>Back to sign in</ThemedText></Pressable></View>;
}

const styles = StyleSheet.create({ container: { backgroundColor: '#FFF9FC', flex: 1, gap: Spacing.three, padding: Spacing.four, paddingTop: 64 }, brand: { color: '#9F174E', fontSize: 30, fontWeight: '800' }, input: { backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 12, borderWidth: 1, color: '#351B27', minHeight: 50, paddingHorizontal: Spacing.three }, button: { alignItems: 'center', backgroundColor: '#9F174E', borderRadius: 12, paddingVertical: Spacing.three }, buttonText: { color: '#FFFFFF', fontWeight: '700' }, error: { color: '#A11445' }, success: { color: '#28704A', lineHeight: 21 }, back: { color: '#9F174E', textAlign: 'center' } });
