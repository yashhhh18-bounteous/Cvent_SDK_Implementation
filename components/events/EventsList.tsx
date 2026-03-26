import type { Event } from "@/lib/types/cvent";
import { EventCard } from "@/components/events/EventCard";

interface EventsListProps {
  events: Event[];
}

export function EventsList({ events }: EventsListProps) {
  if (!events.length) {
    return <p className="rounded-xl border border-border bg-card p-6 text-sm text-slate-700">No events available yet.</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {events.map((event) => (
        <EventCard event={event} key={event.id} />
      ))}
    </div>
  );
}
