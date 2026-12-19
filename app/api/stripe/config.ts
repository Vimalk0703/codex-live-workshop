import Stripe from "stripe";
import {createClient} from "@supabase/supabase-js";

export function stripeTestConfig() {
  if (process.env.WORKSHOP_STRIPE_TEST_ENABLED !== "true") return null;

  const key = process.env.STRIPE_SECRET_KEY;
  const parent = process.env.WORKSHOP_STRIPE_ACCOUNT_ID;
  const account = process.env.WORKSHOP_STRIPE_SANDBOX_ID;
  const origin = process.env.WORKSHOP_STRIPE_RETURN_ORIGIN;
  const databaseKey = process.env.SUPABASE_SECRET_KEY;
  const databaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const projectRef = process.env.WORKSHOP_SUPABASE_REF;

  if (!key || !/^(sk|rk)_test_/.test(key)
    || !parent?.startsWith("acct_") || !account?.startsWith("acct_") || account === parent
    || !origin || !databaseKey?.startsWith("sb_secret_")
    || !projectRef || databaseUrl !== `https://${projectRef}.supabase.co`) return null;

  let url: URL;
  try { url = new URL(origin); }
  catch { return null; }
  const loopback = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.origin !== origin || (url.protocol !== "https:" && !(loopback && url.protocol === "http:"))) return null;

  if (!loopback && (origin !== process.env.WORKSHOP_NETLIFY_URL || !process.env.WORKSHOP_NETLIFY_SITE_ID)) return null;
  const webhook = loopback ? process.env.STRIPE_WEBHOOK_SECRET : process.env.STRIPE_HOSTED_WEBHOOK_SECRET;
  if (!webhook?.startsWith("whsec_")) return null;

  return {
    stripe: new Stripe(key, {maxNetworkRetries: 2}),
    webhook,
    account,
    origin,
    database: createClient(databaseUrl, databaseKey, {
      auth: {persistSession: false, autoRefreshToken: false},
    }),
  };
}
