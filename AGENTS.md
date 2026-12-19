# Sports court booking app: rules for the coding agent

This is a practice copy of the Codex Live workshop demo (19 December 2026), a court booking app for sports centres in Tamil Nadu. All venues, prices and bookings are fictional. Answer in plain English, even if the user writes in Tamil.

## How to work with me
- One request at a time. For an idea or question, discuss it. Wait for my go before building.
- Read PRD.md and context/product.md before changing the app. For a cloud step, read only the matching section of context/services.md.
- "What's next?" means: look at what exists, explain the biggest gap with a concrete example, recommend one step, and wait.
- For UI feedback, change only what I asked and keep everything that works.
- End each step with what changed, one thing I can check myself, and what is still simulated, verified or untested.

## Safety
- No accounts, remote repositories, deployments, database changes or payments until I ask for that step.
- Use a new practice resource for every service. Never reuse a project, database or site because its name looks familiar. Never touch anything real or live.
- I operate dashboards. Give me one navigation path, the field names and what I should see, then pause until I say done.
- Never ask for passwords, keys or one time codes in chat. I add test keys myself to .env.local (ignored by Git, to avoid accidental commits) or to the host's settings. Do not print or log key values. Only the Supabase URL and publishable key may reach the browser.
- Show database migrations before they run and explain who can read and change each table.
- Payments in Stripe test mode only. Live keys and real money are my decision and my action.
- Check the staged files before any push. Never commit .env files.
- Keep a working local version. If a cloud step stalls, offer to come back to it.
- Use `node check.mjs` for local data checks. A successful build does not prove the booking flow works: run the checks in context/tests.md.
