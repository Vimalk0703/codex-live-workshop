# Codex Live workshop kit

Take-home kit from the AI with Vimal "Codex Live: Build a Real Project With AI" workshop (19 December 2026).

The workshop demo was a sports court booking app for Tamil Nadu, built with Codex, Supabase, Stripe in test mode, GitHub and Netlify. This kit turns it into a suggested workflow you can practise on your own idea: idea, one page PRD, local build, database and sign in, test payments, GitHub and deploy.

## What is inside

| Folder | What it is | Use it when |
|---|---|---|
| `skills/idea-to-live-app/` | A draft skill written to walk your coding agent through the seven stages, one at a time, with a check after each | You want to build your own idea the way we did in the workshop |
| `skills/meeting-recap/` | The small practice skill: meeting notes to decisions, actions and open questions | You want to learn what a skill is with a five minute exercise |
| `practice/` | Two fictional meeting notes and an answer for each | You are trying the meeting recap exercise |
| `templates/` | Blank `AGENTS.md`, `PRD.md` and `context/` files | You start a new project and want the agent to remember your rules |
| `../PRD.md`, `../AGENTS.md` and `../context/` | The demo app's own plan, rules and context files, at the top of this repository | You want to see what good ones look like |
| `prompts.md` | The prompts for each stage, ready to copy | You are not sure what to type next |
| `learn/markdown-and-skills.md` | What a Markdown file is and what a skill is, with examples and steps | Any of these words are new to you |

## First, what is a skill?

A skill is a folder with one instruction file called `SKILL.md`. It holds a process you want the agent to follow every time, so you do not have to explain it again. Think of it as a recipe card you hand to the agent.

Codex and Claude Code both read the same basic `SKILL.md` format. For simple skills like these, only the folder is different; each product also has optional extras (see `learn/markdown-and-skills.md`). A skill is instructions, not a lock or a guarantee, so you still check what the agent does. New to `.md` files or skills? Read `learn/markdown-and-skills.md` first.

## Set up the skill, step by step

### Step 1. Download the kit
On this repository's GitHub page, click the green **Code** button, then **Download ZIP**. Unzip it. The kit is in the `kit` folder, and the skills are in `kit/skills`.

### Step 2. Make a project folder for your idea
Create an empty folder, for example `my-booking-app`. Open it in Codex or Claude Code as a project.

### Step 3. Copy the skill into the right place

**If you use Codex**
1. Inside your project folder, create a folder called `.agents`, and inside that a folder called `skills`. The dot at the start matters. Finder and File Explorer may hide folders that start with a dot.
2. Copy the whole `idea-to-live-app` folder into `.agents/skills/`.
3. You should now have `my-booking-app/.agents/skills/idea-to-live-app/SKILL.md`.

Want it in every project? Put it at `$HOME/.agents/skills/idea-to-live-app/SKILL.md` instead.

**If you use Claude Code**
1. Inside your project folder, create `.claude/skills/`.
2. Copy the whole `idea-to-live-app` folder into it.
3. You should now have `my-booking-app/.claude/skills/idea-to-live-app/SKILL.md`.

Want it in every project? Use `~/.claude/skills/idea-to-live-app/SKILL.md` instead.

Stuck on hidden folders? Ask the agent: "Create .agents/skills in this project and tell me where to paste the idea-to-live-app folder." (Use `.claude/skills` for Claude Code.)

### Step 4. Start it
- **Codex desktop app:** type `$` in the message box and pick `idea-to-live-app` (it may also appear in the `/` list). **Codex CLI or IDE extension:** run `/skills` or type `$`. Then add your idea after it.
- **Claude Code:** type `/idea-to-live-app` followed by your idea.

If the skill does not show up, restart the app once. New skills are usually picked up on their own. Both skills, in the versions in this kit, were run on sample inputs in the Codex and the Claude Code command line tools (`$name` and `/name`) and behaved as described. Not yet tested: the Codex desktop app. If your app behaves differently, follow the official pages: [Codex skills](https://learn.chatgpt.com/docs/build-skills), [Claude Code skills](https://code.claude.com/docs/en/skills).

### Step 5. Talk to it like this

```
$idea-to-live-app
I want an app for home tutors in Coimbatore. Parents find a tutor
by subject and area, book a trial class and pay a small fee.
Ask me questions first. Do not write code yet.
```

(In Claude Code, start with `/idea-to-live-app` instead of `$idea-to-live-app`.)

### Step 6. What to expect
These are what the skill is written to do, not guarantees. Agents can skip steps, so watch for each one.

1. **Questions first.** It asks about your users and your first version before it suggests anything.
2. **A one page PRD.** It writes `PRD.md` and stops. Read it. Ask for changes. Nothing is built yet.
3. **You say "build the first version".** It builds a local version with sample data and gives you a preview link. Try it as each type of user.
4. **You ask "what's next?"** It names the biggest gap and suggests one step, such as a shared database. It waits for your go.
5. **Dashboard steps are yours.** For Supabase, Stripe, GitHub and Netlify it is written to tell you where to click and what you should see, and not to ask for passwords or keys in chat. If it ever asks, do not paste them. You add test keys yourself to a git-ignored file such as `.env.local`, or to the host settings.
6. **Every stage ends with proof.** What changed, one thing you can check yourself, and what is still simulated or untested.

Payments stay in test mode because you use test keys; the tools do not enforce it. Switching to live keys or taking real money is a decision you make and do yourself, after everything works in test mode.

A live link from step 7 is usually public, even if you open it in a private window. A working deploy is not the same as ready for real users.

## Try the practice skill first (10 minutes)

1. Make a folder called `practice-run`. Copy `practice/notes.txt` and `practice/second.txt` into it.
2. Copy the `skills/meeting-recap` folder so you get `practice-run/.agents/skills/meeting-recap/SKILL.md` (Codex) or `practice-run/.claude/skills/meeting-recap/SKILL.md` (Claude Code).
3. Run `$meeting-recap notes.txt` (Codex) or `/meeting-recap notes.txt` (Claude Code). Then compare with `practice/recap-answer.md`.
4. Run it again on `second.txt`. Compare with `practice/second-recap-answer.md`. Check line 2: being at a meeting does not make someone the owner of a task. Did the agent invent an owner?

That last check is the lesson. A skill saves you typing. You still check its work against the source.

## Safety rules we used in the workshop
- Use a new, separate test project for every service. Test projects can still cost money or expose data, so check billing and visibility, and delete them when done.
- Read every database change before it runs, try it on the test project first and keep a backup.
- Use test keys. Add them yourself to a git-ignored file (Git skips it only if `.gitignore` lists it and it was never committed before) or the host settings. Never in chat, screenshots, logs or GitHub. This lowers risk; it does not make a key invisible to tools or deploys, so rotate any key that leaks.
- Test mode only for payments until the owner decides otherwise. Test mode simulates the payment itself; your data, who can access it and the service's costs can still be real.
- One successful test does not prove the app is ready for real users.

## More to read
More free guides: the AI with Vimal Library at aiwithvimal.com/library.
