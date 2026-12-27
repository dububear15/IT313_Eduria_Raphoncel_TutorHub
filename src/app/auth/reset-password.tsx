import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/services/supabase';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  async function updatePassword() {
    if (password.length < 6) return setError('Use at least 6 characters.');
    if (password !== confirmation) return setError('Passwords do not match.');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) return setError(updateError.message);
    router.replace('/');
  }
  return <View style={styles.container}><ThemedText style={styles.brand}>TutorHub</ThemedText><ThemedText type="subtitle">Set a new password</ThemedText><ThemedText themeColor="textSecondary">Choose a new password for your account.</ThemedText><TextInput accessibilityLabel="New password" onChangeText={setPassword} placeholder="New password" placeholderTextColor="#A77B8C" secureTextEntry style={styles.input} value={password} /><TextInput accessibilityLabel="Confirm password" onChangeText={setConfirmation} placeholder="Confirm new password" placeholderTextColor="#A77B8C" secureTextEntry style={styles.input} value={confirmation} />{error && <ThemedText style={styles.error}>{error}</ThemedText>}<Pressable onPress={() => void updatePassword()} style={styles.button}><ThemedText style={styles.buttonText}>Update password</ThemedText></Pressable></View>;
}

const styles = StyleSheet.create({ container: { backgroundColor: '#FFF9FC', flex: 1, gap: Spacing.three, padding: Spacing.four, paddingTop: 64 }, brand: { color: '#9F174E', fontSize: 30, fontWeight: '800' }, input: { backgroundColor: '#FFFFFF', borderColor: '#E8C7D3', borderRadius: 12, borderWidth: 1, color: '#351B27', minHeight: 50, paddingHorizontal: Spacing.three }, button: { alignItems: 'center', backgroundColor: '#9F174E', borderRadius: 12, paddingVertical: Spacing.three }, buttonText: { color: '#FFFFFF', fontWeight: '700' }, error: { color: '#A11445' } });
