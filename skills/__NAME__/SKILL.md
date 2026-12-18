---
name: __NAME__
description: Turn rough notes into a print-ready card, one page in A6, A4 or US Letter, as one HTML file the user prints or saves as PDF. Use when the user wants a note card, a notice for a board or a fridge, a small flyer, a reminder card, or asks to make rough notes look good on paper.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/__NAME__/
  repository: https://github.com/isatimur/__NAME__
---

# __NAME__

Turn the user's rough notes into one card: a title, short text, and an optional line at the foot. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/__NAME__.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/__NAME__.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/__NAME__.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/__NAME__.mjs`.

## Rules

- **The user's facts only.** Every date, time, place, price and name on the card comes from the user. Ask for what is missing.
- **The user's words.** Fix spelling and tidy lists; the claims and phrasing stay theirs.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes; their own files stay as they are.
- **The user's language.** Write the card in it, and set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the title, the main text, and an optional label above the title (`kicker`) and line at the foot (`footer`). Ask for the paper size only if the user cares (default A6).

If the user says "no questions", take the defaults: theme `ruled`, paper `a6`, no kicker, no footer. Say which defaults you took.

Done when: you have a title and the main text, or the user chose the defaults.

### 2. Write the JSON

Write `card.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Seed swap on Saturday",
  "kicker": "Fernhill Allotments",
  "body": "Bring what you saved last summer.\n\n- Label each envelope\n- Come early",
  "footer": "Saturday 10:00 to 12:00",
  "theme": "ruled",
  "paper": "a6"
}
```

In `body`, a blank line starts a new paragraph, and lines that start with `- ` form a list.

### 3. Validate

```bash
node "ENGINE" validate card.json
```

Fix every error and run it again. Read the warnings too: a long body shrinks the text to fit.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview card.json --out card-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render card.json --theme ruled --paper a6 --out card.html
```

Open `card.html`. To print: margins "None", "Background graphics" on, scale 100%.

`node "ENGINE" pdf card.html --out card.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `card.html` exists and is open for the user.

## Report back

Tell the user the output path, the theme and the paper, and any warnings. Keep it short.

## Troubleshooting

- **Text looks small.** The body is long, so the text shrank to fit. Cut the notes or use `--paper a4`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past __NAME__, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/__NAME__.

<!-- tools/related-skill-md.mjs in isatimur/artifacts-timurisa replaces this section from data/related.json. -->
