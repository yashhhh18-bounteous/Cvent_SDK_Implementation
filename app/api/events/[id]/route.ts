import { NextResponse } from "next/server";
import type { Event as CventEvent } from "@cvent/sdk/models/components";
import { EventFormatJson } from "@cvent/sdk/models/components";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";
import type { Event } from "@/lib/types/cvent";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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

function mapCventEventDetail(raw: CventEvent): Event {
  return {
    id: raw.id ?? "",
    title: raw.title,
    description: raw.description ?? `Status: ${raw.status ?? raw.eventStatus ?? "Unknown"}`,
    location: formatEventLocation(raw),
    venueType: "hotel",
    startDate: raw.start?.toISOString() ?? new Date().toISOString(),
    endDate: raw.end?.toISOString() ?? new Date().toISOString(),
    capacity: raw.capacity ?? 0,
    featured: false,
    createdAt: raw.created?.toISOString() ?? new Date().toISOString(),
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    ensureCventSdkConfig();

    const response = await cventSDK.events.getEventById({ id });
    return NextResponse.json({ data: mapCventEventDetail(response) });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to fetch event from Cvent.");

    if (details.statusCode === 404) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    console.error(`[GET /api/events/${id}]`, error);
    return NextResponse.json(
      {
        error: "Failed to fetch event from Cvent.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

