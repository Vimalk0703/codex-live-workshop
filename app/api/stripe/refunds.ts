import type Stripe from "stripe";
import {stripeTestConfig} from "./config";

type Config = NonNullable<ReturnType<typeof stripeTestConfig>>;

export const idOf = (value: string | {id: string} | null) =>
  typeof value === "string" ? value : value?.id;

export async function recordBookingRefund(config: Config, refund: Stripe.Refund) {
  const booking = refund.metadata?.workshop_booking;
  const sessionId = refund.metadata?.workshop_session;
  if (refund.metadata?.workshop_kind !== "booking_cancel" || !booking || !sessionId) return null;

  const session = await config.stripe.checkout.sessions.retrieve(sessionId);
  const paymentIntent = idOf(session.payment_intent);
  if (session.livemode || session.client_reference_id !== booking || session.metadata?.booking !== booking
    || session.payment_status !== "paid" || !paymentIntent || paymentIntent !== idOf(refund.payment_intent)
    || session.amount_total !== refund.amount || session.currency !== "inr" || refund.currency !== "inr") {
    throw Error("Refund does not match the original Stripe test payment.");
  }

  const {data, error} = await config.database.rpc("workshop_booking_refund_record", {
    booking_ref: booking, session_ref: sessionId, refund_ref: refund.id,
    refund_amount: refund.amount, provider_status: refund.status,
  });
  if (error) throw Error("Could not record the test refund.");
  return data as "succeeded" | "pending" | "failed";
}
