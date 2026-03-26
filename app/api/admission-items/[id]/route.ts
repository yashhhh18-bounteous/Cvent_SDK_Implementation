import { NextResponse } from "next/server";
import type { ExistingAdmissionItem } from "@cvent/sdk/models/components";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";
import type { AdmissionItem } from "@/lib/types/cvent";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function mapAdmissionItem(item: ExistingAdmissionItem): AdmissionItem {
  return {
    id: item.id ?? "",
    eventId: item.event?.id ?? "",
    name: item.name ?? "Admission item",
    description: item.description ?? "",
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;

  try {
    ensureCventSdkConfig();

    await cventSDK.events.getEventById({ id });

    const result = await cventSDK.events.listAdmissionItems({
      filter: `event.id eq '${id}'`,
    });

    const admissionItems: AdmissionItem[] = [];

    for await (const page of result) {
      admissionItems.push(...page.result.data.map(mapAdmissionItem));
    }

    return NextResponse.json({ data: admissionItems });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to fetch admission items from Cvent.");

    if (details.statusCode === 404) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    console.error(`[GET /api/admission-items/${id}]`, error);
    return NextResponse.json(
      {
        error: "Failed to fetch admission items from Cvent.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}

