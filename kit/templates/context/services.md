# Live integrations

Read only the section for the step we are on. Use a new resource for each service.

## Database and sign in (for example Supabase)
- I create the project and check its name, region and cost.
- Show the migration first. Row level security on every private table.
- Public reads only for public listings. Each user reads only their own records.

## Payments (for example Stripe), test mode only
- Hosted checkout. The server sets the price.
- Confirm only after the server checks the payment with the provider (verified event or status lookup). Match amount, currency and order. Ignore duplicates. Never trust the browser redirect alone.

## GitHub and hosting (for example Netlify)
- New private repository. Check staged files first. No .env files.
- New hosting project. Environment variables on this site only. Add the live address to auth redirects.
