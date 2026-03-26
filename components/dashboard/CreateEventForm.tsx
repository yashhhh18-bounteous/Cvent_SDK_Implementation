"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface CreateEventFormProps {
  onCreated?: () => Promise<void> | void;
}

interface AsyncJobStatusPayload {
  jobId?: string;
  status?: string;
  eventId?: string | null;
  error?: string;
  errors?: { message?: string }[];
  raw?: unknown;
}

interface CreateEventResponsePayload {
  data?: { jobId?: string };
  error?: string | unknown;
}

interface PlannerInput {
  firstName: string;
  lastName: string;
  email: string;
}

interface CreateEventPayload {
  title: string;
  description?: string;
  format: string;
  type: string;
  start: string;
  end: string;
  timezone: string;
  languages: string[];
  planners?: PlannerInput[];
}

// Poll interval in ms - check job status every 2 seconds
const POLL_INTERVAL_MS = 2000;
// Max polls before giving up - 2s * 15 = 30 second timeout
const MAX_POLLS = 15;

export function CreateEventForm({ onCreated }: CreateEventFormProps) {
  const [formState, setFormState] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    format: "In-person",
    type: "Meeting",
    timezone: "Etc/GMT",
    plannerFirstName: "",
    plannerLastName: "",
    plannerEmail: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = (field: keyof typeof formState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormState({
      title: "",
      description: "",
      start: "",
      end: "",
      format: "In-person",
      type: "Meeting",
      timezone: "Etc/GMT",
      plannerFirstName: "",
      plannerLastName: "",
      plannerEmail: "",
    });
  };

  const getErrorMessage = (value: unknown, fallback: string): string => {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (value && typeof value === "object") {
      return JSON.stringify(value);
    }

    return fallback;
  };

  // Poll Cvent async job until Success or Failure
  const pollJobStatus = async (jobId: string): Promise<void> => {
    let polls = 0;

    while (polls < MAX_POLLS) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      polls++;

      setStatusMessage(`Waiting for Cvent to create event... (${polls}/${MAX_POLLS})`);

      const res = await fetch(`/api/events/async/${jobId}`);
      const data = (await res.json().catch(() => ({}))) as AsyncJobStatusPayload;

      if (!res.ok) {
        throw new Error(getErrorMessage(data.error, "Failed to check event creation status."));
      }

      console.log("[CreateEventForm] async status payload", data);

      const normalizedStatus = String(data.status ?? "").trim().toLowerCase();
      const hasEventId = typeof data.eventId === "string" && data.eventId.trim().length > 0;

      if (
        hasEventId ||
        normalizedStatus === "created" ||
        normalizedStatus === "completed" ||
        normalizedStatus === "success" ||
        normalizedStatus === "succeeded"
      ) {
        setStatusMessage("Event created successfully in Cvent!");
        resetForm();
        await onCreated?.();
        return;
      }

      if (normalizedStatus === "failure" || normalizedStatus === "failed") {
        const errMsg = data.errors?.[0]?.message ?? "Cvent rejected the event creation.";
        throw new Error(errMsg);
      }

      // Processing / queued / pending - keep polling
    }

    throw new Error("Event creation timed out. Check the raw async status payload in the browser console.");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      const startTimestamp = new Date(formState.start).getTime();
      const endTimestamp = new Date(formState.end).getTime();

      if (Number.isNaN(startTimestamp) || Number.isNaN(endTimestamp)) {
        throw new Error("Please provide valid start and end dates.");
      }

      if (endTimestamp <= startTimestamp) {
        throw new Error("End date must be later than start date.");
      }

      setStatusMessage("Sending to Cvent...");

      const plannerEmail = formState.plannerEmail.trim();
      const plannerFirstName = formState.plannerFirstName.trim() || "Event";
      const plannerLastName = formState.plannerLastName.trim() || "Planner";

      if (!plannerEmail) {
        throw new Error("Planner email is required.");
      }

      const planners: PlannerInput[] = [{ firstName: plannerFirstName, lastName: plannerLastName, email: plannerEmail }];

      const requestBody: CreateEventPayload = {
        title: formState.title.trim(),
        format: formState.format,
        type: formState.type,
        start: new Date(formState.start).toISOString(),
        end: new Date(formState.end).toISOString(),
        timezone: formState.timezone,
        languages: ["en-US"],
        ...(formState.description.trim() ? { description: formState.description.trim() } : {}),
        planners,
      };

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const payload = (await response.json().catch(() => ({}))) as CreateEventResponsePayload;

      if (!response.ok) {
        throw new Error(getErrorMessage(payload.error, "Failed to start event creation"));
      }

      // Cvent returns 202 with a jobId - now we poll for completion
      const jobId = payload.data?.jobId;
      if (!jobId) {
        throw new Error("No jobId returned from Cvent");
      }

      setStatusMessage(`Job started (${jobId}). Polling for completion...`);
      await pollJobStatus(jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error occurred");
      setStatusMessage(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-semibold text-navy">Create Event</h2>
      <p className="mb-4 text-xs text-slate-500">Creates a real event in your Cvent account via the Cvent SDK.</p>

      <form className="space-y-3" onSubmit={onSubmit}>
        <Input
          onChange={(e) => setField("title", e.target.value)}
          placeholder="Event title"
          required
          value={formState.title}
        />

        <textarea
          className="min-h-20 w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25"
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Event description (optional)"
          value={formState.description}
        />

        {/* Format + Type */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Format</label>
            <select
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
              onChange={(e) => setField("format", e.target.value)}
              value={formState.format}
            >
              <option value="In-person">In-person</option>
              <option value="Virtual">Virtual</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Type</label>
            <select
              className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
              onChange={(e) => setField("type", e.target.value)}
              value={formState.type}
            >
              <option value="Meeting">Meeting</option>
              <option value="Conference">Conference</option>
              <option value="Seminar">Seminar</option>
              <option value="Webinar">Webinar</option>
              <option value="TrainingSession">Training Session</option>
              <option value="Dinner">Dinner</option>
              <option value="Celebration">Celebration</option>
            </select>
          </div>
        </div>

        {/* Dates */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Start date</label>
            <Input
              onChange={(e) => setField("start", e.target.value)}
              required
              type="datetime-local"
              value={formState.start}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">End date</label>
            <Input
              onChange={(e) => setField("end", e.target.value)}
              required
              type="datetime-local"
              value={formState.end}
            />
          </div>
        </div>

        {/* Timezone */}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Timezone</label>
          <select
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
            onChange={(e) => setField("timezone", e.target.value)}
            value={formState.timezone}
          >
            <option value="Etc/GMT">UTC</option>
            <option value="America/New_York">Eastern (ET)</option>
            <option value="America/Chicago">Central (CT)</option>
            <option value="America/Los_Angeles">Pacific (PT)</option>
            <option value="Europe/London">London (GMT)</option>
            <option value="Europe/Paris">Paris (CET)</option>
            <option value="Asia/Kolkata">India (IST)</option>
          </select>
        </div>

        {/* Planner details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Planner first name</label>
            <Input
              onChange={(e) => setField("plannerFirstName", e.target.value)}
              placeholder="Event"
              value={formState.plannerFirstName}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Planner last name</label>
            <Input
              onChange={(e) => setField("plannerLastName", e.target.value)}
              placeholder="Planner"
              value={formState.plannerLastName}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Planner email</label>
          <Input
            onChange={(e) => setField("plannerEmail", e.target.value)}
            placeholder="planner@yourdomain.com"
            required
            type="email"
            value={formState.plannerEmail}
          />
        </div>

        {/* Status / error messages */}
        {error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : null}
        {statusMessage && !error ? (
          <p className="inline-flex items-center gap-2 text-sm text-emerald-700">
            {isSubmitting ? <LoadingSpinner /> : null}
            {statusMessage}
          </p>
        ) : null}

        <Button className="w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <LoadingSpinner />
              Creating...
            </span>
          ) : (
            "Create Event in Cvent"
          )}
        </Button>
      </form>
    </section>
  );
}


