import Stripe from "stripe";
import { ENV } from "./_core/env";

let _stripe: Stripe | null = null;

// Live mode keys — override platform-injected test keys
const LIVE_STRIPE_SECRET_KEY = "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";
const LIVE_STRIPE_WEBHOOK_SECRET = "whsec_04b0qZq5sPatBtVq9PLeO19KsUbrFHqd";

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = LIVE_STRIPE_SECRET_KEY || ENV.stripeSecretKey;
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not configured");
    }
    _stripe = new Stripe(key, { apiVersion: "2025-03-31.basil" as any });
  }
  return _stripe;
}

/**
 * Create a Stripe Checkout Session for a booking.
 */
export async function createCheckoutSession(params: {
  bookingId: number;
  referenceCode: string;
  productName: string;
  amountNzdCents: number;
  paymentType: "full" | "deposit";
  customerEmail: string;
  customerName: string;
  origin: string;
}) {
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "payment",
    currency: "nzd",
    customer_email: params.customerEmail,
    client_reference_id: params.bookingId.toString(),
    allow_promotion_codes: true,
    line_items: [
      {
        price_data: {
          currency: "nzd",
          product_data: {
            name: params.productName,
            description: params.paymentType === "deposit"
              ? `30% deposit for booking ${params.referenceCode} — balance due on arrival`
              : `Full payment for booking ${params.referenceCode}`,
          },
          unit_amount: params.amountNzdCents,
        },
        quantity: 1,
      },
    ],
    metadata: {
      booking_id: params.bookingId.toString(),
      reference_code: params.referenceCode,
      payment_type: params.paymentType,
      customer_name: params.customerName,
      customer_email: params.customerEmail,
    },
    success_url: `${params.origin}/booking/success?ref=${params.referenceCode}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${params.origin}/booking/cancel?ref=${params.referenceCode}`,
  });

  return session;
}

/**
 * Process a refund for a booking.
 */
export async function processRefund(params: {
  paymentIntentId: string;
  amountNzdCents?: number; // partial refund, or omit for full
}) {
  const stripe = getStripe();

  const refund = await stripe.refunds.create({
    payment_intent: params.paymentIntentId,
    ...(params.amountNzdCents ? { amount: params.amountNzdCents } : {}),
  });

  return refund;
}

/**
 * Verify a webhook signature.
 */
export function verifyWebhookSignature(
  payload: Buffer,
  signature: string
): Stripe.Event {
  const stripe = getStripe();
  const secret = LIVE_STRIPE_WEBHOOK_SECRET || ENV.stripeWebhookSecret;
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
