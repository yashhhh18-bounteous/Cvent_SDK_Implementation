"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Attendee } from "@/lib/types/cvent";

interface UseAttendeesResult {
  attendees: Attendee[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useAttendees(eventId: string): UseAttendeesResult {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFetchingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (!eventId) {
      setAttendees([]);
      setError(null);
      return;
    }

    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/events/${eventId}/attendees`, {
        cache: "no-store",
      });

      const payload = (await response.json()) as Attendee[] | { data?: Attendee[]; error?: string };

      if (!response.ok) {
        throw new Error(
          !Array.isArray(payload) && payload.error ? payload.error : "Failed to fetch attendees",
        );
      }

      setAttendees(Array.isArray(payload) ? payload : payload.data ?? []);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Unexpected error occurred");
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (!eventId) {
      setAttendees([]);
      setError(null);
      return;
    }

    void refresh();
  }, [eventId, refresh]);

  return { attendees, isLoading, error, refresh };
}
