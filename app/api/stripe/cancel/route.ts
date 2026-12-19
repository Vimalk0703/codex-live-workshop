import {stripeTestConfig} from "../config";
import {bookingReference, signedInPlayer} from "../player";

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
    const {data: sessionId, error} = await config.database.rpc("workshop_stripe_session", {
      booking_ref: booking, player: user.id,
    });
    if (error || typeof sessionId !== "string") {
      return Response.json({error: "No open Stripe checkout to cancel."}, {status: 409});
    }
    let session = await config.stripe.checkout.sessions.retrieve(sessionId);
    if (session.livemode || session.client_reference_id !== booking || session.metadata?.player !== user.id) {
      return new Response(null, {status: 409});
    }
    if (session.status === "open") {
      try {
        session = await config.stripe.checkout.sessions.expire(sessionId);
      } catch {
        session = await config.stripe.checkout.sessions.retrieve(sessionId);
      }
    }
    if (session.status !== "expired" || session.payment_status !== "unpaid") {
      return Response.json({error: "Stripe is checking your payment. Refresh My bookings shortly."}, {status: 409});
    }
    const {error: releaseError} = await config.database.rpc("workshop_stripe_release", {
      booking_ref: booking, player: user.id, session_ref: sessionId,
    });
    if (releaseError) return new Response(null, {status: 503});
    return new Response(null, {status: 204});
  } catch {
    return Response.json({error: "Could not close the checkout. Try again shortly."}, {status: 503});
  }
}
