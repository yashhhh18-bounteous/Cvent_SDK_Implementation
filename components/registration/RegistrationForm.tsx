"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdmissionItem } from "@/lib/types/cvent";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface RegistrationFormProps {
  eventId: string;
  admissionItems: AdmissionItem[];
}

function formatAdmissionItemLabel(item: AdmissionItem): string {
  const pricing = [item.currency, typeof item.price === "number" ? item.price : undefined]
    .filter((value): value is string | number => value !== undefined && value !== "")
    .join(" ");

  return pricing ? `${item.name} (${pricing})` : item.name;
}

export function RegistrationForm({ eventId, admissionItems }: RegistrationFormProps) {
  const router = useRouter();
  const [formState, setFormState] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    admissionItemId: admissionItems[0]?.id ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onChange = (field: keyof typeof formState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/events/${eventId}/attendees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Registration failed");
      }

      const fullName = `${formState.firstName} ${formState.lastName}`.trim();
      router.push(`/events/${eventId}/confirmation?name=${encodeURIComponent(fullName)}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-navy">Register for this event</h2>
      <form className="space-y-3" onSubmit={onSubmit}>
        <Input
          onChange={(event) => onChange("firstName", event.target.value)}
          placeholder="First name"
          required
          value={formState.firstName}
        />
        <Input
          onChange={(event) => onChange("lastName", event.target.value)}
          placeholder="Last name"
          required
          value={formState.lastName}
        />
        <Input
          onChange={(event) => onChange("email", event.target.value)}
          placeholder="Email"
          required
          type="email"
          value={formState.email}
        />
        <Input
          onChange={(event) => onChange("company", event.target.value)}
          placeholder="Company (optional)"
          value={formState.company}
        />

        {admissionItems.length ? (
          <select
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-foreground shadow-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/25"
            onChange={(event) => onChange("admissionItemId", event.target.value)}
            value={formState.admissionItemId}
          >
            {admissionItems.map((item) => (
              <option key={item.id} value={item.id}>
                {formatAdmissionItemLabel(item)}
              </option>
            ))}
          </select>
        ) : null}

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button className="w-full" disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <LoadingSpinner />
              Submitting...
            </span>
          ) : (
            "Confirm Registration"
          )}
        </Button>
      </form>
    </section>
  );
}

