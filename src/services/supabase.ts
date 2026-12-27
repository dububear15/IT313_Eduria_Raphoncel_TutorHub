import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Expo Router renders web routes on the server first. AsyncStorage's web
// adapter needs `window`, so return an empty storage during that server pass.
const safeStorage = {
  getItem: async (key: string) =>
    typeof window === 'undefined' ? null : AsyncStorage.getItem(key),
  setItem: async (key: string, value: string) => {
    if (typeof window !== 'undefined') await AsyncStorage.setItem(key, value);
  },
  removeItem: async (key: string) => {
    if (typeof window !== 'undefined') await AsyncStorage.removeItem(key);
  },
};

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: safeStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
