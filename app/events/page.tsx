"use client";

import { EventsList } from "@/components/events/EventsList";
import { useEvents } from "@/hooks/useEvents";

export default function EventsPage() {
  const { events, isLoading, error, refresh } = useEvents();

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold text-navy">All Events</h1>
      <p className="text-sm text-slate-700">Browse hotel and cruise events available for registration.</p>
      {error ? (
        <div className="rounded-xl border border-border bg-card p-6 text-sm text-red-600">
          {error}
          <button className="ml-3 text-navy underline-offset-4 hover:underline" onClick={() => void refresh()}>
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <p className="rounded-xl border border-border bg-card p-6 text-sm text-slate-700">Loading events...</p>
      ) : (
        <EventsList events={events} />
      )}
    </main>
  );
}
