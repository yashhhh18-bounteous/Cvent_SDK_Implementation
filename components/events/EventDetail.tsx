import { Badge } from "@/components/ui/Badge";
import type { AdmissionItem, Event } from "@/lib/types/cvent";
import { formatDateRange } from "@/lib/utils";

interface EventDetailProps {
  event: Event;
  admissionItems: AdmissionItem[];
}

function formatAdmissionItemPrice(item: AdmissionItem): string | null {
  const pricing = [item.currency, typeof item.price === "number" ? item.price : undefined]
    .filter((value): value is string | number => value !== undefined && value !== "")
    .join(" ");

  return pricing || null;
}

export function EventDetail({ event, admissionItems }: EventDetailProps) {
  return (
    <section className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-navy">{event.title}</h1>
        <Badge tone={event.venueType === "cruise" ? "gold" : "navy"}>
          {event.venueType === "cruise" ? "Cruise Event" : "Hotel Event"}
        </Badge>
      </div>

      <p className="text-sm text-slate-700">{event.description}</p>

      <div className="grid gap-3 rounded-lg border border-border bg-background p-4 text-sm sm:grid-cols-2">
        <p>
          <span className="font-medium text-navy">Date:</span> {formatDateRange(event.startDate, event.endDate)}
        </p>
        <p>
          <span className="font-medium text-navy">Location:</span> {event.location}
        </p>
        <p>
          <span className="font-medium text-navy">Capacity:</span> {event.capacity}
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-navy">Admission Items</h2>
        {admissionItems.length ? (
          <ul className="space-y-2 text-sm text-slate-700">
            {admissionItems.map((item) => {
              const pricing = formatAdmissionItemPrice(item);

              return (
                <li className="rounded-lg border border-border bg-white p-3" key={item.id}>
                  <p className="font-medium text-navy">{item.name}</p>
                  <p>{item.description || "No description provided."}</p>
                  {pricing ? <p className="mt-1 text-xs font-medium text-slate-600">{pricing}</p> : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-slate-700">No admission items defined yet.</p>
        )}
      </div>
    </section>
  );
}

