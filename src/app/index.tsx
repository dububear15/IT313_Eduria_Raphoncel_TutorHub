import { Redirect, router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Animated, Pressable, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/auth-context';
import { Spacing } from '@/constants/theme';

export default function WelcomeScreen() {
  const { session, isLoading } = useAuth();

  if (isLoading) return null;
  if (session) return <Redirect href="/(tabs)" />;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <StudyIllustration />
        <ThemedText style={styles.kicker}>USTP VILLANUEVA CAMPUS</ThemedText>
        <ThemedText type="title" style={styles.title}>Study better, together.</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
          Find friendly peer tutors, reserve a seat, and make every study session count.
        </ThemedText>

        <View style={styles.featureCard}>
          <Feature icon="⌕" title="Find your match" text="Browse sessions by subject, schedule, and category." />
          <Feature icon="▣" title="Book with confidence" text="Keep your tutoring plans organized in one place." />
          <Feature icon="▥" title="Learn at your pace" text="Bring your questions and leave with a clearer path forward." />
        </View>

        <Pressable style={styles.primaryButton} onPress={() => router.push('/auth/login')}>
          <ThemedText style={styles.primaryText}>Sign in</ThemedText>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => router.push('/auth/register')}>
          <ThemedText style={styles.secondaryText}>Create an account</ThemedText>
        </Pressable>
        <ThemedText type="small" themeColor="textSecondary" style={styles.footer}>Peer tutoring made simple.</ThemedText>
      </ScrollView>
    </SafeAreaView>
  );
}

function StudyIllustration() {
  const float = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1800, useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1800, useNativeDriver: true }),
    ]));
    animation.start();
    return () => animation.stop();
  }, [float]);
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  return (
    <Animated.View style={[styles.bookIllustration, { transform: [{ translateY }] }]} accessibilityLabel="Open book illustration">
      <View style={styles.bookPageLeft}><View style={styles.bookLine} /><View style={styles.bookLine} /><View style={[styles.bookLine, styles.bookLineShort]} /></View>
      <View style={styles.bookPageRight}><View style={styles.bookLine} /><View style={styles.bookLine} /><View style={[styles.bookLine, styles.bookLineShort]} /></View>
      <ThemedText style={styles.bookSparkle}>✦</ThemedText>
    </Animated.View>
  );
}

function Feature({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}><ThemedText style={styles.featureIconText}>{icon}</ThemedText></View>
      <View style={styles.featureCopy}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{text}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#FFF9FC', flex: 1 },
  backgroundImage: StyleSheet.absoluteFill,
  backgroundTint: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(126, 15, 70, 0.18)' },
  content: { flexGrow: 1, justifyContent: 'center', padding: Spacing.four, paddingBottom: Spacing.five },
  bookIllustration: { alignItems: 'center', flexDirection: 'row', height: 110, justifyContent: 'center', marginBottom: Spacing.two, position: 'relative' },
  bookPageLeft: { backgroundColor: '#FFF0F6', borderColor: '#9F1239', borderRadius: 8, borderWidth: 2, height: 70, justifyContent: 'center', padding: Spacing.two, transform: [{ rotate: '-5deg' }], width: 62 },
  bookPageRight: { backgroundColor: '#FFF0F6', borderColor: '#9F1239', borderRadius: 8, borderWidth: 2, height: 70, justifyContent: 'center', padding: Spacing.two, transform: [{ rotate: '5deg' }], width: 62 },
  bookSparkle: { color: '#C2185B', fontSize: 26, position: 'absolute', right: 70, top: 8 },
  mascotGlow: { backgroundColor: '#FAD6E6', borderRadius: 70, height: 118, position: 'absolute', width: 118 },
  mascotBody: { alignItems: 'center', backgroundColor: '#F9A8D4', borderColor: '#EC6FA8', borderRadius: 38, borderWidth: 2, height: 88, justifyContent: 'center', shadowColor: '#9F1239', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 5 }, width: 104 },
  mascotFace: { alignItems: 'center', flexDirection: 'row', height: 32, justifyContent: 'center', marginTop: -12, width: 64 },
  eye: { backgroundColor: '#831843', borderRadius: 4, height: 7, width: 7 },
  eyeRight: { marginLeft: 18 },
  smile: { borderBottomColor: '#831843', borderBottomWidth: 2, borderRadius: 12, height: 12, marginLeft: -23, marginTop: 15, position: 'absolute', width: 18 },
  mascotBook: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 5, bottom: -10, height: 30, justifyContent: 'center', position: 'absolute', transform: [{ rotate: '-6deg' }], width: 56 },
  bookLine: { backgroundColor: '#F1B8D0', height: 2, marginVertical: 2, width: 34 },
  bookLineShort: { width: 22 },
  sparkleOne: { position: 'absolute', right: 48, top: 14 },
  sparkleTwo: { left: 50, position: 'absolute', top: 38 },
  sparkleText: { color: '#C2185B', fontSize: 24 },
  kicker: { color: '#C2185B', fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginBottom: Spacing.two },
  title: { fontSize: 38, lineHeight: 44, maxWidth: 420 },
  subtitle: { fontSize: 16, lineHeight: 25, marginTop: Spacing.two, maxWidth: 460 },
  featureCard: { backgroundColor: '#FFF0F6', borderColor: '#F1B8D0', borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, gap: Spacing.three, marginTop: Spacing.four, padding: Spacing.three },
  featureRow: { alignItems: 'center', flexDirection: 'row', gap: Spacing.two },
  featureIcon: { alignItems: 'center', backgroundColor: '#FAD6E6', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  featureIconText: { color: '#9F1239', fontSize: 25, fontWeight: '500', lineHeight: 28 },
  featureCopy: { flex: 1, gap: Spacing.half },
  primaryButton: { alignItems: 'center', backgroundColor: '#C2185B', borderRadius: 14, marginTop: Spacing.four, paddingVertical: Spacing.three },
  primaryText: { color: '#FFFFFF', fontWeight: '700' },
  secondaryButton: { alignItems: 'center', borderColor: '#C2185B', borderRadius: 14, borderWidth: 1, marginTop: Spacing.two, paddingVertical: Spacing.three },
  secondaryText: { color: '#C2185B', fontWeight: '700' },
  footer: { marginTop: Spacing.three, textAlign: 'center' },
});
