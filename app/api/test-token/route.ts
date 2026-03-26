import { NextResponse } from "next/server";
import { cventSDK, ensureCventSdkConfig, getCventErrorDetails } from "@/lib/cvent/cventSdk";

export async function GET() {
  try {
    ensureCventSdkConfig();

    const validation = await cventSDK.authentication.validateToken();

    return NextResponse.json({
      success: true,
      data: validation,
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    const details = getCventErrorDetails(error, "Failed to validate the configured Cvent token.");
    console.error("[GET /api/test-token]", error);

    return NextResponse.json(
      {
        success: false,
        error: details.message,
        cventError: details.payload,
        cventStatus: details.statusCode,
      },
      { status: details.statusCode ?? 500 },
    );
  }
}

