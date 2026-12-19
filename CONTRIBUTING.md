# Contributing

Thank you for wanting to improve the workshop app or kit. This repository is owned by Vimal. Anyone can propose a change; the owner reviews each one and decides whether to merge it.

## How to propose a change

1. **Fork** this repository to your own GitHub account (the Fork button at the top of the page).
2. **Make a branch** in your fork for one change, for example `add-waiting-list`.
3. **Build one change**, with Codex or by hand. Keep it small: one feature or one fix.
4. **Run the checks** before you open a pull request:
   - `node check.mjs`
   - the checks in `context/tests.md` that relate to your change
   - for changes in `kit/`, read every changed file once as a beginner would
5. **Open a pull request** from your branch to this repository's `main` branch. Say what you changed, why, and what you tested (passed, failed or not tested).

## What not to include

- No `.env.local` files, API keys, passwords or tokens. If a key was ever committed, even briefly, replace it in that service's dashboard.
- No real personal data: no real names, emails or phone numbers in data files or screenshots.
- No changes to someone else's service settings, and no live payment keys.

## What happens next

The owner reads the pull request and may ask for changes. A pull request is merged only if the owner chooses to merge it. Opening one does not guarantee it will be merged.
