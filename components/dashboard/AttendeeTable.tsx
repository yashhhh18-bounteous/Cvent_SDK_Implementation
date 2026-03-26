import type { Attendee } from "@/lib/types/cvent";
import { formatDateTime } from "@/lib/utils";

interface AttendeeTableProps {
  attendees: Attendee[];
}

export function AttendeeTable({ attendees }: AttendeeTableProps) {
  if (!attendees.length) {
    return <p className="rounded-lg border border-border bg-white p-4 text-sm text-slate-700">No attendees yet.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border bg-gold-soft/50 text-navy">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Registered</th>
          </tr>
        </thead>
        <tbody>
          {attendees.map((attendee) => (
            <tr className="border-b border-border last:border-b-0" key={attendee.id}>
              <td className="px-4 py-3 font-medium text-navy">
                {attendee.firstName} {attendee.lastName}
              </td>
              <td className="px-4 py-3">{attendee.email}</td>
              <td className="px-4 py-3">{attendee.company ?? "-"}</td>
              <td className="px-4 py-3">{formatDateTime(attendee.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
