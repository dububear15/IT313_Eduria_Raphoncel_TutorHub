import { useCallback, useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SessionCard } from '@/components/sessions/session-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useBookings } from '@/context/booking-context';
import { useSessions } from '@/hooks/use-sessions';
import type { Category, TutorSession } from '@/types/tutoring';
import { hasConflict } from '@/utils/conflicts';

const categories: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [refreshing, setRefreshing] = useState(false);
  const { data: sessions, isLoading, error, isOffline, offlineReason, refetch } = useSessions();
  const { bookings, isBooked } = useBookings();
  const bookedSessions = useMemo(
    () => sessions.filter((session) => bookings.some((booking) => booking.session_id === session.id)),
    [bookings, sessions],
  );

  const filteredSessions = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return sessions.filter((session) => {
      const matchesCategory = selectedCategory === 'All' || session.category === selectedCategory;
      const matchesSearch =
        query.length === 0 ||
        session.subject.toLowerCase().includes(query) ||
        session.tutor.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [searchText, selectedCategory, sessions]);

  const clearFilters = useCallback(() => {
    setSearchText('');
    setSelectedCategory('All');
  }, []);

  const refreshSessions = useCallback(() => {
    setRefreshing(true);
    void refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  const renderSession = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked={isBooked(item.id)}
        conflict={Boolean(hasConflict(item, bookedSessions))}
        onPress={(session) =>
          router.push({ pathname: '/sessions/[id]', params: { id: String(session.id) } })
        }
      />
    ),
    [bookedSessions, isBooked],
  );

  const activeFilters = searchText.length > 0 || selectedCategory !== 'All';

  if (isLoading) {
    return <StatusView title="Loading sessions…" message="Connecting to TutorHub." />;
  }

  if (error) {
    return <StatusView title="Could not load sessions" message={error} actionLabel="Retry" onAction={refetch} />;
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <FlatList
        data={filteredSessions}
        keyExtractor={(session) => String(session.id)}
        renderItem={renderSession}
        ItemSeparatorComponent={SessionSeparator}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshSessions} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            {isOffline && (
              <ThemedView type="backgroundElement" style={styles.offlineBanner}>
                <ThemedText type="small" themeColor="textSecondary">
                  Demo sessions are shown because live data is unavailable: {offlineReason ?? 'check your connection and database setup.'}
                </ThemedText>
              </ThemedView>
            )}
            <View style={styles.headingRow}>
              <View style={styles.headingText}>
                <ThemedText type="smallBold" style={styles.eyebrow}>USTP VILLANUEVA CAMPUS</ThemedText>
                <ThemedText type="subtitle" style={styles.title}>
                  Find your study flow.
                </ThemedText>
                <ThemedText themeColor="textSecondary">
                  Friendly peer tutoring, one session at a time.
                </ThemedText>
              </View>
              <ThemedView type="backgroundElement" style={styles.countBadge}>
                <ThemedText type="smallBold">{filteredSessions.length}</ThemedText>
              </ThemedView>
            </View>

            <TextInput
              accessibilityLabel="Search sessions or tutors"
              onChangeText={setSearchText}
              placeholder="Search subject or tutor"
              placeholderTextColor="#737780"
              returnKeyType="search"
              style={styles.searchInput}
              value={searchText}
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}>
              {categories.map((category) => {
                const selected = selectedCategory === category;

                return (
                  <Pressable
                    key={category}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setSelectedCategory(category)}
                    style={[styles.categoryButton, selected && styles.categoryButtonSelected]}>
                    <ThemedText
                      type="small"
                      themeColor={selected ? 'background' : 'textSecondary'}
                      style={selected && styles.categoryButtonTextSelected}>
                      {category}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.resultsRow}>
              <ThemedText type="smallBold">Available sessions</ThemedText>
              {activeFilters && (
                <Pressable accessibilityRole="button" onPress={clearFilters} hitSlop={8}>
                  <ThemedText type="smallBold" style={styles.clearText}>
                    Clear filters
                  </ThemedText>
                </Pressable>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          <ThemedView type="backgroundElement" style={styles.emptyState}>
            <ThemedText type="smallBold">No sessions found</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" style={styles.emptyMessage}>
              Try a different search or clear the filters to see all sessions.
            </ThemedText>
            <Pressable accessibilityRole="button" onPress={clearFilters} style={styles.emptyButton}>
              <ThemedText style={styles.emptyButtonText}>Show all sessions</ThemedText>
            </Pressable>
          </ThemedView>
        }
      />
    </SafeAreaView>
  );
}

function StatusView({ title, message, actionLabel, onAction }: { title: string; message: string; actionLabel?: string; onAction?: () => void | Promise<void> }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.statusView}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.statusMessage}>{message}</ThemedText>
      {actionLabel && onAction && <Pressable onPress={() => void onAction()} style={styles.emptyButton}><ThemedText style={styles.emptyButtonText}>{actionLabel}</ThemedText></Pressable>}
    </SafeAreaView>
  );
}

function SessionSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  statusView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.four,
  },
  statusMessage: {
    marginTop: Spacing.two,
    textAlign: 'center',
  },
  offlineBanner: {
    borderRadius: 12,
    padding: Spacing.two,
  },
  listContent: {
    paddingBottom: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  header: {
    gap: Spacing.three,
    marginBottom: Spacing.three,
    paddingTop: Spacing.two,
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  headingText: {
    flex: 1,
    gap: Spacing.one,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
  eyebrow: {
    color: '#C2185B',
    fontSize: 11,
    letterSpacing: 1.1,
  },
  countBadge: {
    alignItems: 'center',
    borderRadius: 999,
    height: 36,
    justifyContent: 'center',
    minWidth: 36,
    paddingHorizontal: Spacing.two,
  },
  searchInput: {
    backgroundColor: '#FFF0F6',
    borderColor: '#F1B8D0',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    color: '#111827',
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: Spacing.three,
  },
  categoryList: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  categoryButton: {
    backgroundColor: '#FFF0F6',
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  categoryButtonSelected: {
    backgroundColor: '#C2185B',
  },
  categoryButtonTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  resultsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  clearText: {
    color: '#C2185B',
  },
  separator: {
    height: Spacing.two,
  },
  emptyState: {
    alignItems: 'center',
    borderRadius: 16,
    padding: Spacing.four,
  },
  emptyMessage: {
    marginTop: Spacing.one,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: '#C2185B',
    borderRadius: 12,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
