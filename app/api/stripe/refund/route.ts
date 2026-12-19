import {stripeTestConfig} from "../config";
import {bookingReference, signedInPlayer} from "../player";
import {idOf, recordBookingRefund} from "../refunds";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = stripeTestConfig();
  if (!config) return Response.json({error: "Stripe test refunds are unavailable."}, {status: 503});
  if (request.headers.get("origin") !== config.origin) return new Response(null, {status: 403});

  const user = await signedInPlayer();
  if (!user) return Response.json({error: "Sign in first."}, {status: 401});
  const booking = await bookingReference(request);
  if (!booking) return Response.json({error: "Choose a valid booking."}, {status: 400});

  try {
    const account = await config.stripe.accounts.retrieve(null);
    if (account.id !== config.account) return new Response(null, {status: 503});

    const {data: quote, error} = await config.database.rpc("workshop_booking_refund_begin", {
      booking_ref: booking, requester: user.id,
    });
    if (error || !quote) return Response.json({error: "This booking cannot be refunded."}, {status: 409});
    if (quote.status === "succeeded") return Response.json({status: "succeeded"});
    const session = await config.stripe.checkout.sessions.retrieve(quote.session);
    const intent = idOf(session.payment_intent);
    if (session.livemode || session.payment_status !== "paid" || session.mode !== "payment"
      || session.client_reference_id !== booking || session.metadata?.booking !== booking
      || session.metadata?.player !== quote.player || session.amount_total !== quote.price
      || session.currency !== "inr" || !intent) throw Error("Stripe payment does not match the booking.");

    const refund = quote.refund
      ? await config.stripe.refunds.retrieve(quote.refund)
      : await config.stripe.refunds.create({
        payment_intent: intent, amount: quote.price,
        metadata: {workshop_booking: booking, workshop_session: session.id, workshop_kind: "booking_cancel"},
      }, {idempotencyKey: `workshop-booking-cancel-${session.id}`});
    const status = await recordBookingRefund(config, refund);
    if (!status) throw Error("Stripe refund metadata is missing.");
    return Response.json({status}, {status: status === "pending" ? 202 : 200});
  } catch {
    return Response.json({error: "Could not verify the refund yet. Check the booking and try again shortly."}, {status: 503});
  }
}
