# Markdown and skills, explained simply

## What is a Markdown file?

A Markdown file is a plain text file whose name ends in `.md`. It uses a few simple marks to show structure:

| You type | You get |
|---|---|
| `# Title` | A big heading |
| `## Section` | A smaller heading |
| `- item` | A bullet point |
| `1. step` | A numbered step |
| `**word**` | Bold text |
| `[text](https://example.com)` | A link |

Example you can copy into a file called `notes.md`:

```
# My booking app

## Who it is for
- Venue owners in Chennai
- Players who want a court tonight

## Rules
1. One court, one hour, one booking.
2. **Never** take payment twice.
```

Shown formatted, that becomes: a big title **My booking app**, a smaller heading **Who it is for** with two bullet points, a heading **Rules** with a numbered list, and the word **Never** in bold. (On GitHub, this very file shows all of these formatted.)

How to make one:
1. Open a plain text editor: TextEdit (Format, then Make Plain Text), Notepad, or VS Code.
2. Type the example.
3. Save as `notes.md`. Check it does not become `notes.md.txt`.
4. To see it formatted, open it in VS Code and press Ctrl+Shift+V (Cmd+Shift+V on Mac) for a preview. GitHub also shows `.md` files formatted. Opening the file in Codex may show the plain text rather than a formatted preview. That is fine: the text is what the agent reads.

Agents like Markdown because the headings and lists show the structure clearly. `PRD.md`, `AGENTS.md` and `SKILL.md` in this kit are all Markdown.

## What is a skill?

A skill is a recipe card for the agent: a folder with one Markdown file called `SKILL.md` that holds a job you repeat. It is instructions, not a lock or a guarantee, so you still check the result.

Look at `skills/meeting-recap/SKILL.md`. The part between the two `---` lines is the **frontmatter** (the label on the recipe card):
- `name`: the short name, lowercase with dashes, same as the folder name.
- `description`: what the skill does and when to use it. The agent reads this to decide when the skill fits.

Everything below the frontmatter is the instructions, one rule per line.

**Shared and extra.** This simple format (folder, `SKILL.md`, name, description, instructions) works in both Codex and Claude Code. Each product also has optional extras: Codex can read `agents/openai.yaml` and folders such as `scripts/` and `references/`; Claude Code supports extra header settings. Your first skill needs none of them.

### Make your own in six steps
1. Pick a job you repeat and can check yourself.
2. Do it once with the agent and fix what it gets wrong. The fixes become your rules.
3. Save the file in the right place (create the folders if needed; folders starting with a dot may be hidden):

| | Codex | Claude Code |
|---|---|---|
| This project only | `.agents/skills/meeting-recap/SKILL.md` inside the project folder | `.claude/skills/meeting-recap/SKILL.md` inside the project folder |
| All your projects | `$HOME/.agents/skills/meeting-recap/SKILL.md` | `~/.claude/skills/meeting-recap/SKILL.md` |
| Run it | Desktop app: type `$` in the message box and pick it (it may also appear in the `/` list). CLI or IDE extension: run `/skills` or type `$` | Type `/meeting-recap` |

   Or ask the agent: "Turn what we just did into a skill called meeting-recap. Show it to me before saving."
4. Try a tiny first input. Save this as `notes.txt`:
   ```
   L1. Decision: Run the onboarding session online.
   L2. Ravi will draft the agenda by Thursday.
   L3. Send the invite by Friday.
   ```
   Run `$meeting-recap notes.txt` (Codex) or `/meeting-recap notes.txt` (Claude Code). If it does not appear, restart the app once.
5. Check: `notes-recap.md` exists and `notes.txt` is unchanged; the decision cites L1; "Draft the agenda" is Ravi, Thursday, L2; "Send the invite" has owner **Unknown** (L3). A name there means the skill invented it.
6. Test a second, different input: add "L4. Priya attended the meeting." Attending does not make Priya the owner. If the agent says she is, add a rule and test again. (`practice/second.txt` is a ready-made second input.)

meeting-recap was run on these sample notes in both the Codex and the Claude Code command line tools and gave the expected results. Not yet tested: the Codex desktop app. The checks above describe what should happen. If your app behaves differently, follow the official pages.

Official pages: [Codex skills](https://learn.chatgpt.com/docs/build-skills) · [Claude Code skills](https://code.claude.com/docs/en/skills)
