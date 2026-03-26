import "server-only";

export function verifyCventWebhookSignature(payload: string, signature: string | null): boolean {
  void payload;
  void signature;

  // TODO: Validate payload against CVENT_WEBHOOK_SECRET.
  return true;
}
