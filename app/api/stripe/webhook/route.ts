import {stripeTestConfig} from "../config";
import {recordBookingRefund} from "../refunds";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = stripeTestConfig();
  if (!config) return new Response(null, {status: 503});
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response(null, {status: 400});

  let event;
  try {
    event = config.stripe.webhooks.constructEvent(await request.text(), signature, config.webhook);
  } catch {
    return new Response(null, {status: 400});
  }

  if (event.livemode || (event.account && event.account !== config.account)) {
    return new Response(null, {status: 400});
  }

  if (event.type === "refund.created" || event.type === "refund.updated" || event.type === "refund.failed") {
    if (event.data.object.metadata?.workshop_kind !== "booking_cancel") return new Response(null, {status: 204});
    try {
      const account = await config.stripe.accounts.retrieve(null);
      if (account.id !== config.account) return new Response(null, {status: 503});
      // Use the latest provider state when events are delivered out of order.
      const refund = await config.stripe.refunds.retrieve(event.data.object.id);
      await recordBookingRefund(config, refund);
      return new Response(null, {status: 204});
    } catch {
      return new Response(null, {status: 503});
    }
  }

  if (event.type !== "checkout.session.completed") return new Response(null, {status: 204});

  const session = event.data.object;
  const intent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  const booking = session.metadata?.booking;
  const player = session.metadata?.player;
  if (session.livemode || session.mode !== "payment" || session.payment_status !== "paid"
    || !intent || !booking || !player || booking !== session.client_reference_id) {
    return new Response(null, {status: 204});
  }

  try {
    const account = await config.stripe.accounts.retrieve(null);
    if (account.id !== config.account) return new Response(null, {status: 503});

    const {data: result, error} = await config.database.rpc("workshop_stripe_settle", {
      booking_ref: booking, player, session_ref: session.id, amount: session.amount_total, currency: session.currency,
    });
    if (error) return new Response(null, {status: 503});
    if (result === "refund") {
      const refund = await config.stripe.refunds.create(
        {payment_intent: intent}, {idempotencyKey: `workshop-refund-${session.id}`},
      );
      if (refund.status !== "succeeded" && refund.status !== "pending") return new Response(null, {status: 503});
      const {error: acknowledgement} = await config.database.rpc("workshop_stripe_refund_requested", {
        session_ref: session.id,
      });
      if (acknowledgement) return new Response(null, {status: 503});
    }
    return new Response(null, {status: 204});
  } catch {
    return new Response(null, {status: 503});
  }
}
