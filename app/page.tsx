"use client";

import Link from "next/link";
import { EventsList } from "@/components/events/EventsList";
import { Button } from "@/components/ui/Button";
import { useEvents } from "@/hooks/useEvents";

export default function Home() {
  const { events, isLoading, error, refresh } = useEvents();
  const featuredEvents = events.slice(0, 4);

  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold">Luxury Hotel & Cruise Events</p>
          <h1 className="text-3xl font-semibold leading-tight text-navy sm:text-4xl">
            Plan premium guest experiences and streamline event operations with Cvent-ready workflows.
          </h1>
          <p className="text-sm text-slate-700 sm:text-base">
            Harbor Events helps organizers publish events, manage registrations, and prepare for seamless Cvent
            integration across venues and cruise journeys.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/events">
              <Button>Browse Events</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Organizer Dashboard</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-navy">Featured Upcoming Events</h2>
          <Link className="text-sm font-medium text-navy underline-offset-4 hover:underline" href="/events">
            View all events
          </Link>
        </div>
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
          <EventsList events={featuredEvents} />
        )}
      </section>
    </main>
  );
}
