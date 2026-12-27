import { Pressable, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { TutorSession } from '@/types/tutoring';

import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';

type SessionCardProps = {
  session: TutorSession;
  booked?: boolean;
  conflict?: boolean;
  onPress?: (session: TutorSession) => void;
};

function formatTime(time: string) {
  const [hoursText, minutes] = time.split(':');
  const hours = Number(hoursText);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;

  return `${displayHour}:${minutes} ${period}`;
}

export function SessionCard({ session, booked = false, conflict = false, onPress }: SessionCardProps) {
  const schedule = `${session.day}, ${formatTime(session.start_time)}–${formatTime(session.end_time)}`;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${session.subject} with ${session.tutor}. ${schedule}.${booked ? ' Booked.' : ''}`}
      disabled={!onPress}
      onPress={() => onPress?.(session)}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <ThemedView type="background" style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.titleGroup}>
            <View style={[styles.initial, { backgroundColor: session.color }]}>
              <ThemedText style={styles.initialText}>{session.subject.charAt(0).toUpperCase()}</ThemedText>
            </View>
            <View style={styles.titleText}>
              <ThemedText type="smallBold" numberOfLines={1}>
                {session.subject}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                {session.tutor}
              </ThemedText>
            </View>
          </View>
          <View style={styles.badges}>
          {conflict && !booked && (
            <View style={styles.conflictBadge}>
              <ThemedText style={styles.conflictText}>Conflict</ThemedText>
            </View>
          )}
          {booked && (
            <View style={styles.bookedBadge}>
              <ThemedText style={styles.bookedText}>Booked</ThemedText>
            </View>
          )}
          </View>
        </View>

        <View style={styles.metaRow}>
          <View style={[styles.categoryBadge, { backgroundColor: `${session.color}18` }]}>
            <ThemedText style={[styles.categoryText, { color: session.color }]}>
              {session.category}
            </ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {schedule}
          </ThemedText>
        </View>

        <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
          {session.description}
        </ThemedText>
        <View style={styles.footerRow}>
          <ThemedText type="small" themeColor="textSecondary">
            {session.seats} {session.seats === 1 ? 'seat' : 'seats'} available
          </ThemedText>
          <ThemedText type="smallBold" style={styles.detailsText}>View details ›</ThemedText>
        </View>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: 16,
  },
  pressed: {
    opacity: 0.78,
  },
  card: {
    borderColor: '#E5E7EB',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: Spacing.three,
    padding: Spacing.three,
    shadowColor: '#7F1D4E',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  titleGroup: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    minWidth: 0,
  },
  initial: {
    alignItems: 'center',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  initialText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  titleText: {
    flex: 1,
    gap: Spacing.half,
    minWidth: 0,
  },
  bookedBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  badges: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: Spacing.one,
  },
  conflictBadge: {
    backgroundColor: '#FCE7F3',
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  conflictText: {
    color: '#9D174D',
    fontSize: 12,
    fontWeight: '700',
  },
  bookedText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '700',
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryBadge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  description: {
    lineHeight: 20,
  },
  footerRow: {
    alignItems: 'center',
    borderTopColor: '#F5D8E5',
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
  },
  detailsText: {
    color: '#C2185B',
  },
});
