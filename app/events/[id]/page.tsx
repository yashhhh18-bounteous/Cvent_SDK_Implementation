"use client";

import { useEffect, useState } from "react";
import { EventDetail } from "@/components/events/EventDetail";
import { RegistrationForm } from "@/components/registration/RegistrationForm";
import type { AdmissionItem, Event } from "@/lib/types/cvent";

interface EventDetailPageProps {
  params: {
    id: string;
  };
}

export default function EventDetailPage({ params }: EventDetailPageProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [admissionItems, setAdmissionItems] = useState<AdmissionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [eventResponse, admissionResponse] = await Promise.all([
          fetch(`/api/events/${params.id}`, { cache: "no-store" }),
          fetch(`/api/admission-items/${params.id}`, { cache: "no-store" }),
        ]);

        const eventPayload = (await eventResponse.json()) as { data?: Event; error?: string };
        const admissionPayload = (await admissionResponse.json()) as { data?: AdmissionItem[]; error?: string };

        if (!eventResponse.ok) {
          throw new Error(eventPayload.error ?? "Failed to fetch event.");
        }

        if (!isActive) {
          return;
        }

        setEvent(eventPayload.data ?? null);
        setAdmissionItems(admissionResponse.ok ? admissionPayload.data ?? [] : []);
      } catch (fetchError) {
        if (!isActive) {
          return;
        }
        setError(fetchError instanceof Error ? fetchError.message : "Unexpected error occurred");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      isActive = false;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <main className="rounded-xl border border-border bg-card p-6 text-sm text-slate-700">
        Loading event details...
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="rounded-xl border border-border bg-card p-6 text-sm text-red-600">
        {error ?? "Event not found."}
        <button className="ml-3 text-navy underline-offset-4 hover:underline" onClick={() => location.reload()}>
          Retry
        </button>
      </main>
    );
  }

  return (
    <main className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <EventDetail admissionItems={admissionItems} event={event} />
      <RegistrationForm admissionItems={admissionItems} eventId={params.id} />
    </main>
  );
}
