import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase.from('sessions').select('*').order('id');
  if (error) throw new Error(error.message);
  return (data ?? []) as TutorSession[];
}
