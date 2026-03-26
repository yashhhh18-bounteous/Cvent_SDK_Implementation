import { NextRequest, NextResponse } from "next/server";
import type { Attendee as CventAttendee, AttendeeAddBulkItem, ContactBulkItemJson } from "@cvent/sdk/models/components";
import { AttendeeAddStatusJson, AttendeeInvitedByJson } from "@cvent/sdk/models/components";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";
import type { Attendee } from "@/lib/types/cvent";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface AttendeeRequestBody {
  firstName?: string;
  lastName?: string;
  email?: string;
  company?: string;
  admissionItemId?: string;
}

function normalizeString(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function mapCventAttendee(raw: CventAttendee): Attendee {
  return {
    id: raw.id ?? "",
    eventId: raw.event?.id ?? "",
    firstName: raw.contact?.firstName ?? "",
    lastName: raw.contact?.lastName ?? "",
    email: raw.contact?.email ?? "",
    company: raw.contact?.company,
    admissionItemId: raw.admissionItem?.id,
    createdAt: raw.created?.toISOString() ?? new Date().toISOString(),
  };
}

function getCreatedContactId(item?: ContactBulkItemJson): string | undefined {
  const data = item?.data;

  if (data && typeof data === "object" && "id" in data && typeof data.id === "string") {
    return data.id;
  }

  return undefined;
}

function getCreatedAttendeeId(item?: AttendeeAddBulkItem): string | undefined {
  const data = item?.data;

  if (data && typeof data === "object" && "id" in data && typeof data.id === "string") {
    return data.id;
  }

  return undefined;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id: eventId } = await params;

  try {
    ensureCventSdkConfig();

    const result = await cventSDK.attendees.listAttendees({
      filter: `event.id eq '${eventId}'`,
    });

    const attendees: Attendee[] = [];

    for await (const page of result) {
      attendees.push(...page.result.data.map(mapCventAttendee));
    }

    return NextResponse.json(attendees);
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to fetch attendees from Cvent.");
    console.error(`[GET /api/events/${eventId}/attendees]`, error);

    return NextResponse.json(
      {
        error: "Failed to fetch attendees from Cvent.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { id: eventId } = await params;

  let body: AttendeeRequestBody;
  try {
    body = (await request.json()) as AttendeeRequestBody;
  } catch {
    return NextResponse.json(
      {
        error: "Failed to register attendee.",
        cventError: "Invalid JSON payload.",
        cventStatus: 400,
      },
      { status: 400 },
    );
  }

  const firstName = normalizeString(body.firstName);
  const lastName = normalizeString(body.lastName);
  const email = normalizeString(body.email);
  const company = normalizeString(body.company);

  if (!firstName || !lastName || !email) {
    return NextResponse.json(
      {
        error: "Missing required attendee fields.",
        cventError: null,
        cventStatus: 400,
      },
      { status: 400 },
    );
  }

  try {
    ensureCventSdkConfig();

    const contactResults = await cventSDK.contacts.createContacts({
      requestBody: [
        {
          firstName,
          lastName,
          email,
          ...(company ? { company } : {}),
        },
      ],
    });

    const createdContact = contactResults[0];
    const contactId = getCreatedContactId(createdContact);

    if (!contactId) {
      return NextResponse.json(
        {
          error: "Failed to register attendee.",
          cventError: createdContact?.data ?? createdContact,
          cventStatus: createdContact?.status ?? 502,
        },
        { status: createdContact?.status ?? 502 },
      );
    }

    let admissionItemId = normalizeString(body.admissionItemId);

    if (!admissionItemId) {
      const admissionItems = await cventSDK.events.listAdmissionItems({
        filter: `event.id eq '${eventId}'`,
      });

      for await (const page of admissionItems) {
        const firstAdmissionItem = page.result.data.find((item) => item.id)?.id;
        if (firstAdmissionItem) {
          admissionItemId = firstAdmissionItem;
          break;
        }
      }
    }

    if (!admissionItemId) {
      return NextResponse.json(
        {
          error: "No admission items found for this event.",
          cventError: { message: "No admission items found for this event." },
          cventStatus: 400,
        },
        { status: 400 },
      );
    }

    const attendeeResults = await cventSDK.attendees.createAttendee([
      {
        event: { id: eventId },
        contact: { id: contactId },
        admissionItem: { id: admissionItemId },
        status: AttendeeAddStatusJson.Accepted,
        invitedBy: AttendeeInvitedByJson.Weblink,
      },
    ]);

    const createdAttendee = attendeeResults[0];
    const attendeeId = getCreatedAttendeeId(createdAttendee);

    if (!attendeeId) {
      return NextResponse.json(
        {
          error: "Failed to register attendee.",
          cventError: createdAttendee?.data ?? createdAttendee,
          cventStatus: createdAttendee?.status ?? 502,
        },
        { status: createdAttendee?.status ?? 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Attendee registered successfully.",
        data: {
          id: attendeeId,
          contactId,
          admissionItemId,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to register attendee.");
    console.error(`[POST /api/events/${eventId}/attendees]`, error);

    return NextResponse.json(
      {
        error: "Failed to register attendee.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

