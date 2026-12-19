# Stage checks

A stage is done only when every line that applies is true and the person has seen it. Lines marked **if** apply only when the app has that feature. Skip the others and say why.

## 1. Idea
- You asked questions before suggesting anything, at most three per message.
- You listed what to add, what to cut from the first version, and what is risky.

## 2. PRD
- `PRD.md` fits on one page.
- Every role has a journey. Every business rule has a check someone can try by hand.
- Assumptions and open decisions are listed, not hidden.

## 3. Local build
- The preview runs on their laptop and you gave them the link.
- Sample data is labelled as sample. Anything simulated is labelled as simulated.
- They tried every role. Bad input shows a clear message. It works at phone width.
- You explained the limit: data saved in one browser is not seen by another device yet.

## 4. Shared data and sign in
- They created a new project themselves and checked its name, region and cost.
- You showed the migration and explained who can read and change each table before it ran.
- Row level security (database rules that decide who can read or change each row) is on for every table with private data. It only protects data if the policies are right, so test them with a second account.
- Database changes run on the test project first, with a backup, before any real project.
- Two test accounts: one cannot read or change the other's private records.
- **If** the app uses passwords: sign up, wrong password, sign out and password reset work, and reset links point only to the app's own addresses.
- **If** two people can compete for the same thing (a slot, a seat, the last item): the database itself stops a double booking, not just the screen.
- Keys are test keys, added by the person to a git-ignored env file or the host settings. Never in code, chat, logs or Git. Rotate any key that leaked.

## 5. Test payments (only if the app takes money)
- Test mode keys only. Hosted checkout. The server works out the price, never the browser.
- Remind them that test mode simulates the payment only. The project's data, who can access it and any service costs are still real.
- The server verifies the provider's event signature or looks up the payment status. Amount, currency and order are checked.
- Refresh, double tap and a repeated webhook still confirm once.
- **If** the app holds something during checkout: cancelling or abandoning releases the hold.

## 6. GitHub
- `.gitignore` lists `.env*` and other private files, and the key file was never committed before (Git keeps tracking a file that was already committed). You checked the staged files before the first push.
- The repository is new and private unless the person decides otherwise.

## 7. Deploy
- The site was imported as a new project. Environment variables were set on this site only.
- **If** the app has sign in: auth redirect URLs include the live address.
- They opened the live link in a private window on a phone and completed the main journey. Remind them: a private window only signs them out, the link is usually public, so test services and fictional data stay in place.
- No secret key is in the code sent to the browser. Only a publishable key and a project URL may be there.
- Say plainly that a working deploy is not production ready. The list below comes first.

## Before real users or real money (the owner does these)

The agent can explain and check each step. The owner performs it and approves it in their own words.

- Every acceptance check passed on the live link, written down as passed, failed or untested.
- **If** the app takes money: the owner swaps test keys for live keys in the host settings themselves, after test mode works end to end. If they choose to try one small real payment and refund, they do it themselves.
- **If** the app sends email to outside users: a proper email sender is set up (many services' default sender only reaches your own team).
- A privacy policy, terms and a support contact exist.
- Someone other than the builder reviewed the security questions.
