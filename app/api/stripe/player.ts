import {cookies} from "next/headers";
import {createServerClient} from "@supabase/ssr";

export async function signedInPlayer() {
  const jar = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {cookies: {getAll: () => jar.getAll(), setAll: items => {
      for (const {name, value, options} of items) jar.set(name, value, options);
    }}},
  );
  const {data: {user}} = await supabase.auth.getUser();
  return user;
}

export async function bookingReference(request: Request) {
  const data = await request.json().catch(() => null);
  return typeof data?.booking === "string" && /^BK-[A-F0-9-]{8,36}$/.test(data.booking)
    ? data.booking as string
    : null;
}
