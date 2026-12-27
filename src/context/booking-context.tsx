import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Booking } from '@/types/tutoring';
import { useAuth } from '@/context/auth-context';
import { supabase } from '@/services/supabase';

type NewBooking = Pick<Booking, 'session_id' | 'student_id' | 'topic'>;
type BookingContextValue = {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  addBooking: (booking: NewBooking) => Promise<void>;
  cancelBooking: (bookingId: number) => Promise<void>;
  checkIn: (bookingId: number) => Promise<void>;
  isBooked: (sessionId: number) => boolean;
};

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export function BookingProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storageKey = session ? `tutorhub.bookings.${session.user.id}` : null;
  const cancelledKey = session ? `tutorhub.cancelled.${session.user.id}` : null;

  const saveLocal = useCallback(async (nextBookings: Booking[]) => {
    if (!storageKey) return;
    await AsyncStorage.setItem(storageKey, JSON.stringify(nextBookings));
  }, [storageKey]);

  useEffect(() => {
    let active = true;
    if (!session || !storageKey) {
      const resetTimer = setTimeout(() => {
        if (active) {
          setBookings([]);
          setError(null);
        }
      }, 0);
      return () => { active = false; clearTimeout(resetTimer); };
    }

    // Loading state is intentionally started when the storage/network synchronization begins.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoading(true);
    void Promise.all([AsyncStorage.getItem(storageKey), cancelledKey ? AsyncStorage.getItem(cancelledKey) : Promise.resolve(null)]).then(async ([saved, cancelledSaved]) => {
      const localBookings = saved ? (JSON.parse(saved) as Booking[]) : [];
      let cancelledIds = cancelledSaved ? (JSON.parse(cancelledSaved) as number[]) : [];
      if (!active) return;
      setBookings(localBookings);
      const { data, error: loadError } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
      if (!active) return;
      if (loadError) {
        setError(`Bookings are offline: ${loadError.message}`);
      } else {
        let remoteBookings = (data ?? []) as Booking[];
        if (cancelledIds.length > 0) {
          const idsToRemove = [...cancelledIds];
          const { error: syncError } = await supabase.from('bookings').delete().in('id', idsToRemove);
          remoteBookings = remoteBookings.filter((remote) => !idsToRemove.includes(remote.id));
          if (!syncError) {
            cancelledIds = [];
            if (cancelledKey) await AsyncStorage.setItem(cancelledKey, '[]');
          }
        }
        const merged = [...remoteBookings, ...localBookings.filter((local) => !remoteBookings.some((remote) => remote.session_id === local.session_id))];
        setBookings(merged);
        void saveLocal(merged);
        setError(null);
      }
      setIsLoading(false);
    }).catch(() => {
      if (active) {
        setBookings([]);
        setIsLoading(false);
        setError('Unable to load bookings on this device.');
      }
    });
    return () => { active = false; };
  }, [cancelledKey, session, saveLocal, storageKey]);

  const addBooking = useCallback(async (booking: NewBooking) => {
    if (bookings.some((item) => item.session_id === booking.session_id)) return;
    const localBooking: Booking = { ...booking, id: Date.now(), user_id: session?.user.id ?? 'local-user', checked_in: false, created_at: new Date().toISOString() };
    const { data, error: insertError } = await supabase.from('bookings').insert(booking).select().single();
    if (insertError) {
      setError(`Could not sync this booking: ${insertError.message}. It was saved on this device.`);
      setBookings((current) => {
        const next = [...current, localBooking];
        void saveLocal(next);
        return next;
      });
      return;
    }
    setError(null);
    setBookings((current) => {
      const next = [...current, data as Booking];
      void saveLocal(next);
      return next;
    });
  }, [bookings, saveLocal, session]);

  const cancelBooking = useCallback(async (id: number) => {
    const { error: deleteError } = await supabase.from('bookings').delete().eq('id', id);
    if (deleteError) {
      setError('Booking cancelled on this device. It will be removed from the server when you reconnect.');
      if (id < 1_000_000_000_000 && cancelledKey) {
        const saved = await AsyncStorage.getItem(cancelledKey);
        const cancelledIds = saved ? (JSON.parse(saved) as number[]) : [];
        if (!cancelledIds.includes(id)) await AsyncStorage.setItem(cancelledKey, JSON.stringify([...cancelledIds, id]));
      }
    } else {
      setError(null);
      if (cancelledKey) {
        const saved = await AsyncStorage.getItem(cancelledKey);
        const remaining = (saved ? (JSON.parse(saved) as number[]) : []).filter((cancelledId) => cancelledId !== id);
        await AsyncStorage.setItem(cancelledKey, JSON.stringify(remaining));
      }
    }
    setBookings((current) => {
      const next = current.filter((item) => item.id !== id);
      void saveLocal(next);
      return next;
    });
  }, [cancelledKey, saveLocal]);
  const checkIn = useCallback(async (id: number) => {
    const { error: updateError } = await supabase.from('bookings').update({ checked_in: true }).eq('id', id);
    if (updateError) throw new Error(updateError.message);
    setBookings((current) => {
      const next = current.map((item) => item.id === id ? { ...item, checked_in: true } : item);
      void saveLocal(next);
      return next;
    });
  }, [saveLocal]);
  const isBooked = useCallback((sessionId: number) => bookings.some((item) => item.session_id === sessionId), [bookings]);
  const value = useMemo(() => ({ bookings, isLoading, error, addBooking, cancelBooking, checkIn, isBooked }), [bookings, isLoading, error, addBooking, cancelBooking, checkIn, isBooked]);
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBookings() {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBookings must be used inside BookingProvider');
  return context;
}
