import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import * as Location from 'expo-location';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBookings } from '@/context/booking-context';
import { useAuth } from '@/context/auth-context';
import { hasConflict } from '@/utils/conflicts';
import { sessions } from '@/data/sessions';
import type { TutorSession } from '@/types/tutoring';
import { distanceInMeters } from '@/utils/distance';
import { useSessions } from '@/hooks/use-sessions';

function formatTime(time: string) {
  const [hoursText, minutes] = time.split(':');
  const hours = Number(hoursText);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${minutes} ${period}`;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={styles.detailValue}>
        {value}
      </ThemedText>
    </View>
  );
}

export default function SessionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useSessions();
  const session = data.find((item) => item.id === Number(id)) ?? (!isLoading ? sessions.find((item) => item.id === Number(id)) : undefined);

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.safeArea}>
      <Stack.Screen options={{ title: session?.subject ?? 'Session details' }} />
      {session ? <SessionDetails session={session} availableSessions={data.length > 0 ? data : sessions} /> : isLoading ? <LoadingSession /> : <MissingSession />}
    </SafeAreaView>
  );
}

function SessionDetails({ session, availableSessions }: { session: TutorSession; availableSessions: TutorSession[] }) {
  const schedule = `${session.day}, ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={[styles.initial, { backgroundColor: session.color }]}>
          <ThemedText style={styles.initialText}>{session.subject.charAt(0).toUpperCase()}</ThemedText>
        </View>
        <ThemedText type="subtitle" style={styles.subject}>
          {session.subject}
        </ThemedText>
        <ThemedText themeColor="textSecondary">Peer tutoring session</ThemedText>
      </View>

      <ThemedView type="background" style={styles.detailsCard}>
        <DetailRow label="Tutor" value={session.tutor} />
        <DetailRow label="Category" value={session.category} />
        <DetailRow label="Schedule" value={schedule} />
        <DetailRow label="Location" value={session.room} />
        <DetailRow label="Seats available" value={String(session.seats)} />
      </ThemedView>

      <ThemedView type="background" style={styles.descriptionCard}>
        <ThemedText type="smallBold">About this session</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.description}>
          {session.description}
        </ThemedText>
      </ThemedView>

      <BookingForm session={session} availableSessions={availableSessions} />
    </ScrollView>
  );
}

function BookingForm({ session, availableSessions }: { session: TutorSession; availableSessions: TutorSession[] }) {
  const schedule = `${session.day}, ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;
  const { addBooking, isBooked, bookings, checkIn } = useBookings();
  const { session: authSession } = useAuth();
  const bookedSessions = availableSessions.filter((item) => bookings.some((booking) => booking.session_id === item.id));
  const conflict = hasConflict(session, bookedSessions);
  const [studentId, setStudentId] = useState((authSession?.user.user_metadata?.student_id as string | undefined) ?? '');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<{ studentId?: string; topic?: string }>({});
  const submitted = isBooked(session.id);
  const booking = bookings.find((item) => item.session_id === session.id);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState<string | null>(null);

  async function submitBooking() {
    const nextErrors: { studentId?: string; topic?: string } = {};
    if (!studentId.trim()) nextErrors.studentId = 'Student ID is required.';
    if (studentId.trim() && !/^\d{10}$/.test(studentId.trim())) {
      nextErrors.studentId = 'Enter your 10-digit USTP Student ID.';
    }
    if (!topic.trim()) nextErrors.topic = 'Tell the tutor what you want to study.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      await addBooking({ session_id: session.id, student_id: studentId.trim(), topic: topic.trim() });
    }
  }

  async function performCheckIn() {
    if (!booking) return;
    setCheckingIn(true);
    setCheckInMessage(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setCheckInMessage('Location permission is needed to verify that you are on campus.');
        return;
      }
      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const distance = distanceInMeters(current.coords.latitude, current.coords.longitude, session.lat, session.lng);
      if (distance > 200) {
        setCheckInMessage(`You are about ${Math.round(distance)} m away. Check-in is available within 200 m of the room.`);
        return;
      }
      await checkIn(booking.id);
      setCheckInMessage('Checked in successfully. Have a great tutoring session!');
    } catch (error) {
      setCheckInMessage(error instanceof Error ? error.message : 'Unable to check in right now.');
    } finally {
      setCheckingIn(false);
    }
  }

  if (submitted) {
    return (
      <ThemedView type="background" style={styles.successCard}>
        <View style={styles.successIcon}><ThemedText style={styles.successIconText}>✓</ThemedText></View>
        <ThemedText type="subtitle" style={styles.successTitle}>Booking saved!</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.successMessage}>Your seat for {session.subject} is reserved.</ThemedText>
        <View style={styles.successSummary}>
          <ThemedText style={styles.successSummaryStrong}>{schedule}</ThemedText>
          <ThemedText themeColor="textSecondary">{session.room}</ThemedText>
          <ThemedText themeColor="textSecondary">Topic: {booking?.topic}</ThemedText>
        </View>
        {booking?.checked_in ? <ThemedText style={styles.checkInSuccess}>Checked in ✓</ThemedText> : <Pressable accessibilityRole="button" disabled={checkingIn} onPress={() => void performCheckIn()} style={styles.checkInButton}><ThemedText style={styles.checkInButtonText}>{checkingIn ? 'Checking location…' : 'Check in at location'}</ThemedText></Pressable>}
        {checkInMessage && <ThemedText style={styles.checkInMessage}>{checkInMessage}</ThemedText>}
        <Pressable accessibilityRole="button" onPress={() => router.replace('/(tabs)')} style={styles.homeButton}><ThemedText style={styles.homeButtonText}>Back to sessions</ThemedText></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/(tabs)/bookings')} style={styles.bookingsButton}><ThemedText style={styles.bookingsButtonText}>View my bookings</ThemedText></Pressable>
      </ThemedView>
    );
  }

  return (
    <ThemedView type="background" style={styles.bookingCard}>
      <ThemedText type="smallBold">Book this session</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Enter your details to reserve a seat.
      </ThemedText>
      {conflict && !submitted && (
        <View style={styles.conflictWarning}>
          <ThemedText style={styles.conflictTitle}>Schedule conflict</ThemedText>
          <ThemedText style={styles.conflictMessage}>
            This overlaps with {conflict.subject} ({conflict.day}, {conflict.start_time}–{conflict.end_time}).
          </ThemedText>
        </View>
      )}
      <TextInput
        accessibilityLabel="Student ID"
        keyboardType="number-pad"
        maxLength={10}
        onChangeText={(value) => {
          setStudentId(value);
        }}
        placeholder="e.g. 2022307358"
        placeholderTextColor="#737780"
        style={[styles.input, errors.studentId && styles.inputError]}
        value={studentId}
      />
      {errors.studentId && <ThemedText style={styles.errorText}>{errors.studentId}</ThemedText>}
      <TextInput
        accessibilityLabel="Study topic"
        onChangeText={(value) => {
          setTopic(value);
        }}
        placeholder="What topic do you need help with?"
        placeholderTextColor="#737780"
        style={[styles.input, styles.topicInput, errors.topic && styles.inputError]}
        value={topic}
      />
      {errors.topic && <ThemedText style={styles.errorText}>{errors.topic}</ThemedText>}
      {submitted && (
        <ThemedText style={styles.successText}>Booking details saved. You have a seat reserved.</ThemedText>
      )}
      {booking?.checked_in ? <ThemedText style={styles.checkInSuccess}>Checked in ✓</ThemedText> : submitted && <Pressable accessibilityRole="button" disabled={checkingIn} onPress={() => void performCheckIn()} style={styles.checkInButton}><ThemedText style={styles.checkInButtonText}>{checkingIn ? 'Checking location…' : 'Check in at location'}</ThemedText></Pressable>}
      {checkInMessage && <ThemedText style={styles.checkInMessage}>{checkInMessage}</ThemedText>}
      <Pressable accessibilityRole="button" onPress={() => void submitBooking()} style={styles.bookButton}>
        <ThemedText style={styles.bookButtonText}>{submitted ? 'Booked' : conflict ? 'Book anyway' : 'Book session'}</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

function MissingSession() {
  return (
    <View style={styles.missing}>
      <ThemedText type="smallBold">Session not found</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.description}>
        This session may no longer be available.
      </ThemedText>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
        <ThemedText style={styles.backButtonText}>Go back</ThemedText>
      </Pressable>
    </View>
  );
}

function LoadingSession() {
  return <View style={styles.missing}><ThemedText type="smallBold">Loading session…</ThemedText><ThemedText themeColor="textSecondary" style={styles.description}>Getting the latest session details.</ThemedText></View>;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.three,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingBottom: Spacing.two,
    paddingTop: Spacing.three,
  },
  initial: {
    alignItems: 'center',
    borderRadius: 20,
    height: 72,
    justifyContent: 'center',
    marginBottom: Spacing.one,
    width: 72,
  },
  initialText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },
  subject: {
    fontSize: 30,
    lineHeight: 38,
    textAlign: 'center',
  },
  detailsCard: {
    borderColor: '#E5E7EB',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
  },
  detailRow: {
    alignItems: 'flex-start',
    borderBottomColor: '#E5E7EB',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
  },
  descriptionCard: {
    borderColor: '#E5E7EB',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
    padding: Spacing.three,
  },
  description: {
    lineHeight: 23,
  },
  bookingCard: {
    borderColor: '#E5E7EB',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.two,
    padding: Spacing.three,
  },
  input: {
    backgroundColor: '#FFF0F6',
    borderColor: '#F1B8D0',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    color: '#111827',
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: Spacing.three,
  },
  topicInput: {
    minHeight: 72,
    paddingTop: Spacing.two,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#DC2626',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: -Spacing.one,
  },
  successText: {
    color: '#166534',
    fontSize: 13,
  },
  successCard: {
    alignItems: 'center',
    borderColor: '#B7DFC5',
    borderRadius: 22,
    borderWidth: 1,
    gap: Spacing.two,
    justifyContent: 'center',
    margin: Spacing.three,
    padding: Spacing.four,
  },
  successIcon: {
    alignItems: 'center',
    backgroundColor: '#DDF3E4',
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  successIconText: { color: '#28704A', fontSize: 34, fontWeight: '800' },
  successTitle: { color: '#28704A', textAlign: 'center' },
  successMessage: { textAlign: 'center' },
  successSummary: { alignItems: 'center', backgroundColor: '#F5FBF7', borderRadius: 14, gap: Spacing.one, marginVertical: Spacing.one, padding: Spacing.three, width: '100%' },
  successSummaryStrong: { color: '#351B27', fontWeight: '700', textAlign: 'center' },
  checkInButton: {
    alignItems: 'center',
    backgroundColor: '#28704A',
    borderRadius: 12,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  checkInSuccess: {
    color: '#28704A',
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  checkInMessage: {
    color: '#8A4B08',
    fontSize: 13,
    lineHeight: 19,
  },
  bookButton: {
    alignItems: 'center',
    backgroundColor: '#C2185B',
    borderRadius: 12,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  homeButton: { alignItems: 'center', backgroundColor: '#C2185B', borderRadius: 12, minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.three, width: '100%' },
  homeButtonText: { color: '#FFFFFF', fontWeight: '700' },
  bookingsButton: { alignItems: 'center', borderColor: '#D58AA6', borderRadius: 12, borderWidth: 1, minHeight: 46, justifyContent: 'center', paddingHorizontal: Spacing.three, width: '100%' },
  bookingsButtonText: { color: '#9F174E', fontWeight: '700' },
  conflictWarning: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FDA4AF',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.one,
    padding: Spacing.two,
  },
  conflictTitle: {
    color: '#9F1239',
    fontWeight: '700',
  },
  conflictMessage: {
    color: '#9F1239',
    fontSize: 13,
  },
  missing: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  backButton: {
    backgroundColor: '#C2185B',
    borderRadius: 12,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
