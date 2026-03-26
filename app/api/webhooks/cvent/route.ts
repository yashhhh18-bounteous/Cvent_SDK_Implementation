import { NextRequest, NextResponse } from "next/server";

// Cvent pings GET first to verify your endpoint is alive
export async function GET() {
  return new Response("OK", { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    // Validate static token Cvent sends in Authorization header
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${process.env.CVENT_WEBHOOK_SECRET}`) {
      console.warn("[Cvent Webhook] Unauthorized request - bad token");
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await request.json();
    console.log("[Cvent Webhook] Received:", body.eventType);
    console.log("[Cvent Webhook] Payload:", JSON.stringify(body, null, 2));

    // Route by eventType
    switch (body.eventType) {
      case "InviteeOrGuestAccepted":
        console.log("[Cvent Webhook] Attendee registered:", body.message);
        // TODO: sync to your DB
        break;

      case "InviteeOrGuestCancelled":
        console.log("[Cvent Webhook] Attendee cancelled:", body.message);
        // TODO: update your DB
        break;

      case "ContactCreated":
        console.log("[Cvent Webhook] Contact created:", body.message);
        break;

      case "EventCancelled":
        console.log("[Cvent Webhook] Event cancelled:", body.message);
        break;

      default:
        console.log("[Cvent Webhook] Unhandled eventType:", body.eventType);
    }

    return NextResponse.json({ received: true }, { status: 202 });

  } catch (error) {
    console.error("[Cvent Webhook] Failed to process:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
