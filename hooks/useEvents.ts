"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Event } from "@/lib/types/cvent";

interface UseEventsResult {
  events: Event[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useEvents(): UseEventsResult {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasFetchedRef = useRef(false);
  const isFetchingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/events", { cache: "no-store" });
      const payload = (await response.json()) as { data?: Event[]; error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to fetch events");
      }

      setEvents(payload.data ?? []);
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Unexpected error occurred");
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) {
      return;
    }

    hasFetchedRef.current = true;
    void refresh();
  }, [refresh]);

  return { events, isLoading, error, refresh };
}
