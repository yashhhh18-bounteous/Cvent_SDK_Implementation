import { NextResponse } from "next/server";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";

interface RouteContext {
  params: Promise<{ jobId: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { jobId } = await params;

  try {
    ensureCventSdkConfig();

    const result = await cventSDK.events.getEventAsyncStatus({
      eventCreationId: jobId,
    });

    console.log(
      `[GET /api/events/async/${jobId}] raw Cvent response:`,
      JSON.stringify(result, null, 2),
    );

    return NextResponse.json({
      jobId,
      status: result.status,
      eventId: result.event?.id ?? null,
      errors: result.status === "Failed" ? [{ message: "Cvent reported the event creation failed." }] : [],
      raw: result,
    });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to check event creation status.");
    console.error(`[GET /api/events/async/${jobId}]`, error);

    return NextResponse.json(
      {
        error: "Failed to check event creation status.",
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 502 },
    );
  }
}