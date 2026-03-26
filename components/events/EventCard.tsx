import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import type { Event } from "@/lib/types/cvent";
import { formatDateRange } from "@/lib/utils";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-navy">{event.title}</h3>
        {event.featured ? <Badge tone="gold">Featured</Badge> : null}
      </div>
      <p className="mb-4 text-sm text-slate-700">{event.description}</p>
      <div className="space-y-1 text-sm text-slate-700">
        <p>
          <span className="font-medium text-navy">When:</span> {formatDateRange(event.startDate, event.endDate)}
        </p>
        <p>
          <span className="font-medium text-navy">Where:</span> {event.location}
        </p>
      </div>
      <div className="mt-4">
        <Link className="text-sm font-medium text-navy underline-offset-4 hover:underline" href={`/events/${event.id}`}>
          View details & register
        </Link>
      </div>
    </article>
  );
}
