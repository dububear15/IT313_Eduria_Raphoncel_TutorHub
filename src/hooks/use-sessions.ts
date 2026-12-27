import { useCallback, useEffect, useState } from 'react';

import { getSessions } from '@/services/sessions-api';
import { sessions as demoSessions } from '@/data/sessions';
import type { TutorSession } from '@/types/tutoring';

export function useSessions() {
  const [data, setData] = useState<TutorSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [offlineReason, setOfflineReason] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setData(await getSessions());
      setIsOffline(false);
      setOfflineReason(null);
    } catch (requestError) {
      setData(demoSessions);
      setIsOffline(true);
      setOfflineReason(requestError instanceof Error ? requestError.message : 'Unable to reach the sessions table.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // The request synchronizes external session data and manages its own loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
  }, [refetch]);

  return { data, isLoading, error, isOffline, offlineReason, refetch };
}
