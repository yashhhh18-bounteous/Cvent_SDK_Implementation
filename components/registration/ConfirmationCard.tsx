import Link from "next/link";
import { Button } from "@/components/ui/Button";

interface ConfirmationCardProps {
  eventId: string;
  attendeeName?: string;
}

export function ConfirmationCard({ eventId, attendeeName }: ConfirmationCardProps) {
  return (
    <section className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-sm">
      <p className="mb-2 text-sm font-medium uppercase tracking-wide text-gold">Registration Complete</p>
      <h1 className="mb-3 text-2xl font-semibold text-navy">You are on the guest list.</h1>
      <p className="mb-6 text-sm text-slate-700">
        {attendeeName ? `${attendeeName}, your registration has been received.` : "Your registration has been received."}
      </p>

      <div className="flex justify-center gap-3">
        <Link href={`/events/${eventId}`}>
          <Button variant="outline">Back to Event</Button>
        </Link>
        <Link href="/events">
          <Button>Explore More Events</Button>
        </Link>
      </div>
    </section>
  );
}
