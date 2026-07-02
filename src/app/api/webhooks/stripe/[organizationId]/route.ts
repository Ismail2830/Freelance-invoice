import { NextResponse } from "next/server";
import { getPaymentProvider } from "@/server/payments/provider-registry";

/**
 * Per-organization Stripe webhook endpoint. The organization is identified
 * by the URL path (each org configures this exact URL — including their
 * own organizationId — as the webhook endpoint in their own Stripe
 * dashboard), and the payload signature is verified against that org's own
 * webhook secret. This works without Stripe Connect since each org brings
 * their own regular Stripe account/keys.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ organizationId: string }> },
) {
  const { organizationId } = await params;
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return new NextResponse("Missing stripe-signature header", {
      status: 400,
    });
  }

  const rawBody = await request.text();

  try {
    const result = await getPaymentProvider("STRIPE").handleWebhook(
      organizationId,
      rawBody,
      signature,
    );
    return NextResponse.json({ received: true, handled: result.handled });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook error";
    return new NextResponse(message, { status: 400 });
  }
}
