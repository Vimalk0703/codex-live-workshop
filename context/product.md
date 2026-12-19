# What should work

Start with data/venues.json (10 centres). data/venues-all.json is the expanded set of 100 including those same ten. Choose one, never concatenate. Use stable IDs for upserts. Full city and sport lists are in data/. Labels, illustrations, prices, ratings and sample bookings are fictional. Use a visible demo label. Treat each booking fixture as a relative day in Asia/Kolkata. Demo bookings stay local unless mapped to verified demo users.

## First iteration
Use the existing Next.js App Router, TypeScript, React, Tailwind, Lucide and installed Radix primitives for shadcn-style controls. No scaffold wizard or remote assets. Keep a replaceable data layer with browser storage and a demo reset. Never store passwords. Use an explicit demo role switch only in local mode. No cross-device guarantees.
- Player browses without login. Filter by city, locality and sport. Show venue image, amenities, next free hour, price and availability. Choose court, date and hour, review total, simulate checkout, display reference and My bookings.
- Owner registers a centre, adds courts with sports and prices, sets hours, blocks time, and sees confirmed bookings and total test revenue. Support image preview locally and scoped Supabase Storage uploads at the hosted stage. Keep dashboard private.
- Design for a phone first. Use local court artwork, legible price hierarchy, clear selected and unavailable states, keyboard focus, explicit labels and helpful empty, loading, error and success states. Let audience feedback drive refinements.
- Use hourly slots aligned to the hour. Closing time is exclusive. Exclude past, blocked and occupied slots. Weekend means Saturday and Sunday. Store integer paise, format INR. Align local dates to Asia/Kolkata even on a Canadian laptop. Store hosted timestamps in UTC.
- Demonstrate Rally Yard, Chennai, Velachery, first pickleball court tomorrow 6–7 PM at ₹600 on any day. Keep 7 PM as backup. One booking reference must match in both views. Prioritise this path over photo uploads, analytics and extra filters.
