"use client";

import { useEffect, useMemo, useState } from "react";
import { AttendeeTable } from "@/components/dashboard/AttendeeTable";
import { CreateEventForm } from "@/components/dashboard/CreateEventForm";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useAttendees } from "@/hooks/useAttendees";
import { useEvents } from "@/hooks/useEvents";

export default function DashboardPage() {
  const { events, isLoading: eventsLoading, error: eventsError, refresh: refreshEvents } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState("");

  useEffect(() => {
    if (!events.length) {
      return;
    }

    setSelectedEventId((current) => current || events[0].id);
  }, [events]);

  const {
    attendees,
    isLoading: attendeesLoading,
    error: attendeesError,
    refresh: refreshAttendees,
  } = useAttendees(selectedEventId);

  const selectedEventLabel = useMemo(() => {
    return events.find((event) => event.id === selectedEventId)?.title ?? "";
  }, [events, selectedEventId]);

  return (
    <main className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <CreateEventForm
        onCreated={async () => {
          await refreshEvents();
        }}
      />

      <section className="space-y-4 rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-navy">Attendee Management</h1>
            <p className="text-sm text-slate-700">Select an event to view registrations.</p>
          </div>
          <Button
            onClick={() => {
              void refreshAttendees();
            }}
            variant="outline"
          >
            Refresh
          </Button>
        </div>

        {eventsLoading ? (
          <div className="inline-flex items-center gap-2 text-sm text-slate-700">
            <LoadingSpinner />
            Loading events...
          </div>
        ) : null}

        {eventsError ? <p className="text-sm text-red-600">{eventsError}</p> : null}

        {!eventsLoading && events.length ? (
          <select
            className="w-full max-w-md rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
            onChange={(event) => setSelectedEventId(event.target.value)}
            value={selectedEventId}
          >
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        ) : null}

        {selectedEventLabel ? <p className="text-sm font-medium text-navy">Showing attendees for: {selectedEventLabel}</p> : null}
        {attendeesError ? <p className="text-sm text-red-600">{attendeesError}</p> : null}
        {attendeesLoading ? (
          <div className="inline-flex items-center gap-2 text-sm text-slate-700">
            <LoadingSpinner />
            Loading attendees...
          </div>
        ) : (
          <AttendeeTable attendees={attendees} />
        )}
      </section>
    </main>
  );
}
