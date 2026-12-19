# Codex Live workshop: practice app and take-home kit

From the AI with Vimal "Codex Live: Build a Real Project With AI" workshop (19 December 2026).

This repository has two parts:

- **The practice app** (this folder): the sports court booking app we built in the workshop. Venue owners list courts and prices. Players find a free hour, book it and get a booking reference. The venues, prices, ratings and sample bookings in `data/` are fictional.
- **The take-home kit** (`kit/`): prompts for each step, blank templates, a Markdown and skills explainer, practice files, and a draft skill that walks a coding agent through building your own idea one stage at a time. Start with `kit/README.md`.

The app is built with Next.js. The local version needs no accounts. Supabase (database and sign in), Stripe (test payments), GitHub and Netlify are optional extras you connect yourself, using your own new practice accounts.

## What is in here

| Path | What it is |
|---|---|
| `kit/` | The take-home kit. Start with `kit/README.md` |
| `PRD.md` | The one page plan for the app |
| `AGENTS.md` | Rules the coding agent is meant to read and follow. It is guidance, not a guarantee, so check its work |
| `context/` | What the first version must do, how each service is set up, and the checks that prove it works |
| `data/` | 10 starter venues (`venues.json`) and 100 in 20 cities (`venues-all.json`), all fictional |
| `app/` | The app's code |
| `supabase/migrations/` | Database changes, for when you add your own Supabase test project |
| `.env.example` | The names of the settings the app reads. No values |
| `CONTRIBUTING.md` | How to propose a change |

## Run the app on your laptop (no accounts needed)

You need Node.js 22 or later.

1. Download this repository and open it in Codex (or Claude Code) as a project.
2. Ask: "Install the dependencies from the lockfile, start the app locally and give me the link." (Or run `npm ci`, then `npm run dev`, yourself.)
3. Open the link it gives you, such as `http://localhost:3000`. It normally opens only on your computer.
4. Try it as a player: Chennai, Velachery, Rally Yard, the first pickleball court, tomorrow 6 to 7 pm. Then switch to the owner view and find the same booking reference.
5. Optional: run `node check.mjs` to check the sample data.

In local mode, bookings are saved in your browser only, and the checkout is simulated. That is expected.

## Going further (optional, your own practice accounts)

Read `AGENTS.md` first, then ask the agent "What's next?" It should suggest one step at a time:

- **Shared database and sign in.** Create your own new Supabase project, check its cost and region, and review every migration before it runs.
- **Test payments.** Create your own Stripe sandbox. Use test keys only. The sandbox simulates payments; your data, who can access it and any costs are still real. You add the keys yourself to `.env.local`. This project's `.gitignore` lists it, so Git skips it as long as it was never committed before. That helps avoid committing keys by accident. It is not a security boundary: any tool or app that can read your files can read it, so never paste keys into the chat and replace any key that may have leaked.
- **Going online.** A deployed link is usually public, even when you open it in a private window. Secret keys must stay on the server, never in browser code. A working deploy is not the same as ready for real users.
- **GitHub and Netlify.** Push to a new private repository in your own account, then import it as a new Netlify site.

Test projects can still cost money or expose data. Check billing and visibility, and delete them when you are done.

## Contributing

Anyone can propose a change by forking this repository and opening a pull request. The owner reviews every pull request and decides whether to merge it. See `CONTRIBUTING.md`.

## License

MIT. See `LICENSE`.
