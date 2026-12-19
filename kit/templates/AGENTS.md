# [Project name]

Standing rules for the coding agent. It reads this file at the start of every session. Keep it short. Change anything that does not fit your project.

## How to work with me
- Answer in plain English. Explain any technical word in one line.
- One request at a time. For an idea, discuss it. For a PRD, write only PRD.md. Wait for my go before building.
- "What's next?" means: look at what exists, name the biggest gap with an example, recommend one step, and wait.
- End each step with what changed, one thing I can check myself, and what is still simulated or untested.

## Files to read first
- PRD.md: what we agreed to build.
- context/product.md: what the first version must do.
- context/services.md: how to set up each cloud service, read only the section you need.
- context/tests.md: the checks that prove it works.

## Safety
- No accounts, repositories, deployments, database changes or payments until I ask for that step.
- Use a new resource for every service. Never reuse something because the name looks familiar. Never touch production.
- I operate dashboards. Give me one navigation path, the field names and what I should see. Pause until I say done.
- Never ask for passwords, keys or codes in chat. I add test keys myself to .env.local (ignored by Git, which helps avoid accidental commits but is not a lock) or the host settings. Do not print or log key values. Secret keys never go into browser code.
- Show database migrations before they run and explain who can read and change each table.
- Payments in test mode only. Live keys and real money are my decision and my action.
- Check staged files before any push. Never commit .env files.
