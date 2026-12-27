import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useBookings } from '@/context/booking-context';
import { sessions } from '@/data/sessions';
import { useSessions } from '@/hooks/use-sessions';

function formatTime(time: string) {
  const [hoursText, minutes] = time.split(':');
  const hours = Number(hoursText);
  return `${hours % 12 || 12}:${minutes} ${hours >= 12 ? 'PM' : 'AM'}`;
}

export default function BookingsScreen() {
  const { bookings, cancelBooking, isLoading, error } = useBookings();
  const { data: availableSessions } = useSessions();
  const [pendingCancellation, setPendingCancellation] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const reasons = ['Schedule conflict', 'No longer needed', 'Found another session', 'Other'];

  const closeCancellation = () => {
    setPendingCancellation(null);
    setReason('');
  };

  const confirmCancellation = async () => {
    if (pendingCancellation === null) return;
    await cancelBooking(pendingCancellation);
    closeCancellation();
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View><ThemedText style={styles.kicker}>YOUR STUDY PLAN</ThemedText><ThemedText type="title" style={styles.title}>My Bookings</ThemedText><ThemedText themeColor="textSecondary">Keep track of the sessions you’ve reserved.</ThemedText></View>
          <View style={styles.countBadge}><ThemedText style={styles.countText}>{bookings.length}</ThemedText></View>
        </View>
        {isLoading && <StatusBanner text="Loading your bookings…" />}
        {error && <StatusBanner text={error} warning />}
        {!isLoading && bookings.length === 0 ? <EmptyState /> : bookings.map((booking) => {
          const session = availableSessions.find((item) => item.id === booking.session_id) ?? sessions.find((item) => item.id === booking.session_id);
          if (!session) return null;
          return <View key={booking.id} style={styles.card}><View style={styles.cardTop}><View style={[styles.initial, { backgroundColor: session.color }]}><ThemedText style={styles.initialText}>{session.subject.charAt(0)}</ThemedText></View><View style={styles.cardHeading}><ThemedText type="smallBold" numberOfLines={1}>{session.subject}</ThemedText><ThemedText type="small" themeColor="textSecondary">with {session.tutor}</ThemedText></View><View style={styles.confirmed}><ThemedText style={styles.confirmedText}>Reserved</ThemedText></View></View><View style={styles.details}><ThemedText style={styles.detailStrong}>{session.day} · {formatTime(session.start_time)}–{formatTime(session.end_time)}</ThemedText><ThemedText themeColor="textSecondary">{session.room}</ThemedText><View style={styles.topicBox}><ThemedText style={styles.topicLabel}>STUDY TOPIC</ThemedText><ThemedText themeColor="textSecondary">{booking.topic}</ThemedText></View></View><Pressable onPress={() => { setPendingCancellation(booking.id); setReason(''); }} style={styles.cancelButton}><ThemedText style={styles.cancelText}>Cancel booking</ThemedText></Pressable></View>;
        })}
      </ScrollView>
      <Modal animationType="fade" transparent visible={pendingCancellation !== null} onRequestClose={closeCancellation}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <ThemedText type="subtitle" style={styles.modalTitle}>Cancel this booking?</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.modalMessage}>This will release your reserved seat. You can book another session anytime.</ThemedText>
            <ThemedText style={styles.reasonLabel}>OPTIONAL REASON</ThemedText>
            <View style={styles.reasonGrid}>{reasons.map((item) => <Pressable key={item} onPress={() => setReason(item)} style={[styles.reasonChip, reason === item && styles.reasonChipSelected]}><ThemedText style={[styles.reasonText, reason === item && styles.reasonTextSelected]}>{item}</ThemedText></Pressable>)}</View>
            <View style={styles.modalActions}><Pressable onPress={closeCancellation} style={styles.keepButton}><ThemedText style={styles.keepText}>Keep booking</ThemedText></Pressable><Pressable onPress={() => void confirmCancellation()} style={styles.confirmCancelButton}><ThemedText style={styles.confirmCancelText}>Cancel booking</ThemedText></Pressable></View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function StatusBanner({ text, warning = false }: { text: string; warning?: boolean }) { return <View style={[styles.statusBanner, warning && styles.warningBanner]}><ThemedText style={warning ? styles.warningText : styles.statusText}>{text}</ThemedText></View>; }

function EmptyState() { return <View style={styles.emptyCard}><View style={styles.emptyIcon}><ThemedText style={styles.emptyIconText}>▣</ThemedText></View><ThemedText type="subtitle" style={styles.emptyTitle}>No bookings yet</ThemedText><ThemedText themeColor="textSecondary" style={styles.emptyMessage}>Reserve a tutoring session and it will appear here with its schedule and study topic.</ThemedText><Pressable onPress={() => router.replace('/(tabs)')} style={styles.browseButton}><ThemedText style={styles.browseText}>Browse sessions</ThemedText></Pressable></View>; }

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#FFF9FC', flex: 1 }, content: { gap: Spacing.three, padding: Spacing.three, paddingBottom: Spacing.five }, headerRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.two }, kicker: { color: '#9F174E', fontSize: 11, fontWeight: '800', letterSpacing: 1.1 }, title: { fontSize: 32, lineHeight: 38, marginTop: Spacing.one }, countBadge: { alignItems: 'center', backgroundColor: '#F8E8EE', borderRadius: 20, height: 48, justifyContent: 'center', width: 48 }, countText: { color: '#9F174E', fontSize: 20, fontWeight: '800' }, statusBanner: { backgroundColor: '#F8E8EE', borderRadius: 12, padding: Spacing.two }, statusText: { color: '#6A4050', fontSize: 13 }, warningBanner: { backgroundColor: '#FFF4E5' }, warningText: { color: '#8A4B08', fontSize: 13 }, card: { backgroundColor: '#FFFFFF', borderColor: '#EAC3D1', borderRadius: 20, borderWidth: 1, gap: Spacing.three, padding: Spacing.three }, cardTop: { alignItems: 'center', flexDirection: 'row', gap: Spacing.two }, initial: { alignItems: 'center', borderRadius: 14, height: 48, justifyContent: 'center', width: 48 }, initialText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' }, cardHeading: { flex: 1, gap: Spacing.half }, confirmed: { backgroundColor: '#EAF7EF', borderRadius: 999, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one }, confirmedText: { color: '#28704A', fontSize: 11, fontWeight: '800' }, details: { borderTopColor: '#F0D6E0', borderTopWidth: StyleSheet.hairlineWidth, gap: Spacing.one, paddingTop: Spacing.two }, detailStrong: { color: '#351B27', fontWeight: '700' }, topicBox: { backgroundColor: '#FFF4F7', borderRadius: 12, gap: Spacing.one, marginTop: Spacing.one, padding: Spacing.two }, topicLabel: { color: '#9F174E', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 }, cancelButton: { alignItems: 'center', borderColor: '#D58AA6', borderRadius: 11, borderWidth: 1, paddingVertical: Spacing.two }, cancelText: { color: '#9F174E', fontWeight: '700' }, emptyCard: { alignItems: 'center', backgroundColor: '#F8E8EE', borderRadius: 24, marginTop: Spacing.four, padding: Spacing.four }, emptyIcon: { alignItems: 'center', backgroundColor: '#F3C7D8', borderRadius: 24, height: 64, justifyContent: 'center', width: 64 }, emptyIconText: { color: '#9F174E', fontSize: 30 }, emptyTitle: { marginTop: Spacing.three }, emptyMessage: { lineHeight: 21, marginTop: Spacing.one, textAlign: 'center' }, browseButton: { backgroundColor: '#9F174E', borderRadius: 12, marginTop: Spacing.three, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two }, modalBackdrop: { alignItems: 'center', backgroundColor: 'rgba(35, 15, 25, 0.42)', flex: 1, justifyContent: 'center', padding: Spacing.three }, modalCard: { backgroundColor: '#FFF9FC', borderRadius: 22, gap: Spacing.two, padding: Spacing.three, width: '100%' }, modalTitle: { color: '#351B27' }, modalMessage: { lineHeight: 20 }, reasonLabel: { color: '#9F174E', fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginTop: Spacing.one }, reasonGrid: { gap: Spacing.one }, reasonChip: { backgroundColor: '#F8E8EE', borderColor: '#E8C7D3', borderRadius: 10, borderWidth: 1, padding: Spacing.two }, reasonChipSelected: { backgroundColor: '#9F174E', borderColor: '#9F174E' }, reasonText: { color: '#6A4050', fontSize: 13, textAlign: 'center' }, reasonTextSelected: { color: '#FFFFFF', fontWeight: '700' }, modalActions: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.two }, keepButton: { alignItems: 'center', borderColor: '#D58AA6', borderRadius: 11, borderWidth: 1, flex: 1, paddingVertical: Spacing.two }, keepText: { color: '#9F174E', fontWeight: '700' }, confirmCancelButton: { alignItems: 'center', backgroundColor: '#9F174E', borderRadius: 11, flex: 1, justifyContent: 'center', paddingVertical: Spacing.two }, confirmCancelText: { color: '#FFFFFF', fontWeight: '700' },
  browseText: { color: '#FFFFFF', fontWeight: '700' },
});
