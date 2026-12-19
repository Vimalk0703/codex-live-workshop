# Prompts for each stage

Copy, then change the words in [brackets] to fit your idea. Send one prompt, read the answer and check the result before you send the next.

This is a suggested workflow, based on the workshop demo. Change the order if your app needs it. With the `idea-to-live-app` skill installed, start the first message with `$idea-to-live-app` (Codex) or `/idea-to-live-app` (Claude Code).

## 1. Idea: talk before you build
```
Here is my idea: [one or two sentences about who it is for and what they can do].
Ask me questions one at a time until you understand the users and the first version.
Then tell me what to add, what to cut and what is risky. Do not write code yet.
```

## 2. PRD: put it on one page
```
Write a one page PRD in PRD.md covering the users, main screens, business rules
and acceptance tests. Mark your assumptions. Stop before building.
```
```
Read the PRD as a [venue owner / customer / admin]. What is missing?
Which features can wait until after we prove the first [booking / order]?
```
```
Revise the PRD so [your change]. Show only what changed.
```

## 3. Local build: the smallest complete journey
```
Build the first version locally from the agreed PRD. Use sample data and a clearly
labelled simulated checkout. Start the preview and show me how to try each role.
Leave cloud services disconnected.
```
```
[Describe one change you want]. Keep the rest working. Check the phone layout
and show me what changed.
```

## 4. Shared data and sign in (in a new test project, never a real one)
```
What's next? Look at what exists, explain the biggest gap with an example and
recommend one step. Wait for my go.
```
```
I created a new test project for this. Show me the database changes first. Explain who can read and edit each table.
After my review, import the sample data and show me how to check the count.
```
```
In the test project, add email and password sign up, sign in, sign out and
forgot password. Use test accounts only. Show how a [customer] and an [owner] get different access.
```

## 5. Test payments (only if your app takes money)
```
Add [Stripe / Razorpay] checkout in test mode only. The server sets the price.
The server confirms a payment only after checking it with the provider and
matching the amount and order, and it ignores duplicates. Guide me through each
dashboard screen and tell me where to add each test key myself. Never ask me
to paste a key here.
```
```
Walk me through one [₹600] test payment. Where does the price come from?
What prevents a second booking? How do we know the payment provider confirmed it?
```

## 6. GitHub
```
Run the build and show me every file that will go into Git. Make sure .env files
and secrets are excluded. Then guide me to create a new private repository and push.
```

## 7. Deploy
```
Guide me to import this repository as a new Netlify project. List the environment
variables I must add myself. Check that no secret key ends up in browser code.
After deploy, tell me what to check in a private window, and remind me the
link is public and a working deploy is not the same as ready for real users.
```

## Engineering review
```
Run the checks in the PRD and report each one as passed, failed or untested,
with the evidence. Do not assume a successful build proves the business flow.
```

## When something goes wrong
```
Here's what I expected, what happened and the steps I took. Reproduce it first.
Explain the cause, make the smallest useful fix and repeat the original check.
```

## Quick question without cluttering the main chat
In the Codex desktop app, type `/side` for a temporary side chat (if your version lists it), or open a separate chat, for "what does this word mean?" questions. The main build conversation stays focused.
