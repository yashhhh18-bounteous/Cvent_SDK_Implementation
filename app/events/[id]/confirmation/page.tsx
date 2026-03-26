import { ConfirmationCard } from "@/components/registration/ConfirmationCard";

interface ConfirmationPageProps {
  params: {
    id: string;
  };
  searchParams: {
    name?: string;
  };
}

export default function RegistrationConfirmationPage({ params, searchParams }: ConfirmationPageProps) {
  return (
    <main>
      <ConfirmationCard attendeeName={searchParams.name} eventId={params.id} />
    </main>
  );
}
