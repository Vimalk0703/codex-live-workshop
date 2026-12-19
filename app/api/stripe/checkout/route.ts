import {bookingReference, signedInPlayer} from "../player";
import {stripeTestConfig} from "../config";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = stripeTestConfig();
  if (!config) return Response.json({error: "Stripe test checkout is unavailable."}, {status: 503});
  if (request.headers.get("origin") !== config.origin) return new Response(null, {status: 403});

  const user = await signedInPlayer();
  if (!user) return Response.json({error: "Sign in first."}, {status: 401});

  const booking = await bookingReference(request);
  if (!booking) return Response.json({error: "Choose a valid booking."}, {status: 400});

  try {
    const account = await config.stripe.accounts.retrieve(null);
    if (account.id !== config.account) return new Response(null, {status: 503});

    const {data: quote, error} = await config.database.rpc("workshop_stripe_claim", {
      booking_ref: booking, player: user.id,
    });
    if (error || !quote) return Response.json({error: "This booking hold is unavailable."}, {status: 409});

    const session = await config.stripe.checkout.sessions.create({
      mode: "payment",
      adaptive_pricing: {enabled: false},
      allowed_payment_method_types: ["card"],
      line_items: [{
        quantity: 1,
        price_data: {currency: "inr", unit_amount: quote.price, product_data: {name: quote.court}},
      }],
      client_reference_id: booking,
      metadata: {booking: booking, player: user.id},
      success_url: `${config.origin}/?stripe=return`,
      cancel_url: `${config.origin}/?stripe=cancel`,
      // Stripe's minimum is longer than a booking hold. Late payment is reconciled and refunded.
      expires_at: Math.floor(Date.parse(quote.expires) / 1000) + 35 * 60,
    }, {idempotencyKey: `workshop-checkout-${booking}`});
    if (session.livemode || !session.url || session.status !== "open") {
      return Response.json({error: "Test checkout is no longer open."}, {status: 409});
    }

    const {error: bindError} = await config.database.rpc("workshop_stripe_bind", {
      booking_ref: booking, session_ref: session.id,
    });
    if (bindError) return new Response(null, {status: 503});
    return Response.json({url: session.url}, {headers: {"Cache-Control": "no-store"}});
  } catch {
    return Response.json({error: "Could not start test checkout. Try again shortly."}, {status: 503});
  }
}
