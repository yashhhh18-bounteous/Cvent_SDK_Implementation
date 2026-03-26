import { NextRequest, NextResponse } from "next/server";
import type { Event as CventEvent, EventInput } from "@cvent/sdk/models/components";
import { EventFormatJson, EventTypeJson1 } from "@cvent/sdk/models/components";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";
import type { Event } from "@/lib/types/cvent";

interface PlannerInput {
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface CreateEventRequestBody {
  title?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  start?: string;
  end?: string;
  timezone?: string;
  format?: string;
  type?: string;
  languages?: string[];
  plannerFirstName?: string;
  plannerLastName?: string;
  plannerEmail?: string;
  planners?: PlannerInput[];
}

const EVENT_FORMATS = new Set(Object.values(EventFormatJson));
const EVENT_TYPES = new Set(Object.values(EventTypeJson1));

function formatEventLocation(raw: CventEvent): string {
  const venue = raw.venues?.[0];
  const locationParts = [
    venue?.name,
    venue?.address?.city,
    venue?.address?.region ?? venue?.address?.regionCode,
    venue?.address?.country,
  ].filter(Boolean);

  if (locationParts.length) {
    return locationParts.join(", ");
  }

  return raw.format === EventFormatJson.Virtual ? "Online" : "Location TBD";
}

function mapCventEvent(raw: CventEvent): Event {
  return {
    id: raw.id ?? "",
    title: raw.title,
    description:
      raw.description ??
      ([raw.type, raw.format, raw.status ?? raw.eventStatus].filter(Boolean).join(" - ") || "Cvent event"),
    location: formatEventLocation(raw),
    venueType: "hotel",
    startDate: raw.start?.toISOString() ?? new Date().toISOString(),
    endDate: raw.end?.toISOString() ?? new Date().toISOString(),
    capacity: raw.capacity ?? 0,
    featured: false,
    createdAt: raw.created?.toISOString() ?? new Date().toISOString(),
  };
}

function isValidDate(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

function normalizeString(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeEventFormat(value?: string): EventInput["format"] {
  return EVENT_FORMATS.has(value as EventInput["format"]) ? (value as EventInput["format"]) : EventFormatJson.InPerson;
}

function normalizeEventType(value?: string): EventInput["type"] {
  return EVENT_TYPES.has(value as EventInput["type"]) ? (value as EventInput["type"]) : EventTypeJson1.Meeting;
}

export async function GET() {
  try {
    ensureCventSdkConfig();

    const result = await cventSDK.events.getEvents({});
    const events: Event[] = [];

    for await (const page of result) {
      events.push(...page.result.data.map(mapCventEvent));
    }

    return NextResponse.json({ data: events });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to fetch events from Cvent.");
    console.error("[GET /api/events]", error);

    return NextResponse.json(
      {
        error: "Failed to fetch events from Cvent.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    ensureCventSdkConfig();

    const body = (await request.json()) as CreateEventRequestBody;

    const title = normalizeString(body.title);
    const startValue = normalizeString(body.startDate) ?? normalizeString(body.start);
    const endValue = normalizeString(body.endDate) ?? normalizeString(body.end);

    if (!title || !startValue || !endValue) {
      return NextResponse.json(
        {
          error: "title, plus start/end (or startDate/endDate), are required.",
        },
        { status: 400 },
      );
    }

    if (!isValidDate(startValue) || !isValidDate(endValue)) {
      return NextResponse.json({ error: "Invalid start or end date." }, { status: 400 });
    }

    if (new Date(endValue).getTime() <= new Date(startValue).getTime()) {
      return NextResponse.json({ error: "end must be after start." }, { status: 400 });
    }

    const envPlannerFirstName = normalizeString(process.env.CVENT_PLANNER_FIRST_NAME) ?? "Event";
    const envPlannerLastName = normalizeString(process.env.CVENT_PLANNER_LAST_NAME) ?? "Planner";
    const envPlannerEmail = normalizeString(process.env.CVENT_PLANNER_EMAIL);

    const plannersFromBody = (body.planners ?? [])
      .map((planner) => ({
        firstName: normalizeString(planner.firstName),
        lastName: normalizeString(planner.lastName),
        email: normalizeString(planner.email),
      }))
      .filter(
        (planner): planner is { firstName: string | undefined; lastName: string | undefined; email: string } =>
          Boolean(planner.email),
      )
      .map((planner) => ({
        firstName: planner.firstName ?? envPlannerFirstName,
        lastName: planner.lastName ?? envPlannerLastName,
        email: planner.email,
      }));

    const fallbackPlannerEmail = normalizeString(body.plannerEmail) ?? envPlannerEmail;
    const fallbackPlannerFirstName = normalizeString(body.plannerFirstName) ?? envPlannerFirstName;
    const fallbackPlannerLastName = normalizeString(body.plannerLastName) ?? envPlannerLastName;

    const normalizedPlanners =
      plannersFromBody.length > 0
        ? plannersFromBody
        : fallbackPlannerEmail
          ? [
              {
                firstName: fallbackPlannerFirstName,
                lastName: fallbackPlannerLastName,
                email: fallbackPlannerEmail,
              },
            ]
          : [];

    if (!normalizedPlanners.length) {
      return NextResponse.json(
        { error: "Planner email is required. Provide planners[] or plannerEmail, or set CVENT_PLANNER_EMAIL." },
        { status: 400 },
      );
    }

    const description = normalizeString(body.description);

    const cventPayload: EventInput = {
      title,
      format: normalizeEventFormat(normalizeString(body.format)),
      type: normalizeEventType(normalizeString(body.type)),
      start: new Date(startValue),
      end: new Date(endValue),
      timezone: normalizeString(body.timezone) ?? "Etc/GMT",
      languages: Array.isArray(body.languages) && body.languages.length ? body.languages : ["en-US"],
      planners: normalizedPlanners,
      ...(description ? { description } : {}),
    };

    const createResponse = await cventSDK.events.createEventAsync(cventPayload);
    const jobId = createResponse.result.id;

    return NextResponse.json(
      {
        data: { jobId },
        message: "Event creation started. Poll /api/events/async/{jobId} for status.",
      },
      { status: 202 },
    );
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to create event in Cvent.");
    console.error("[POST /api/events]", error);

    return NextResponse.json(
      {
        error: details.payload ?? details.message,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}



