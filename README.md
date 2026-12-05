# __NAME__

[![CI](https://github.com/isatimur/__NAME__/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/__NAME__/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/__NAME__)](https://github.com/isatimur/__NAME__/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/__NAME__/)

__TAGLINE__

![The example card in the ruled theme: typewriter text on a ruled index card](site/shots/ruled.jpg)

__NAME__ is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/__NAME__/

## What it does

- Turns rough notes into a small JSON file, and the JSON into one print-ready HTML page.
- Fits the text to the page: A6, A4 or US Letter, always one page.
- Ships two themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/__NAME__
/plugin install __NAME__@__NAME__
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/__NAME__
```

Command line (Node 20 or newer):

```bash
npx __NAME__ render notes.json --out card.html
```

## Ask your agent

> Make a card for Saturday's seed swap at the allotments. Ten till noon, bring labelled envelopes.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your text in every theme, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents dates, prices or names.

## Themes

| | |
| --- | --- |
| ![Ruled theme: typewriter text on a ruled index card](site/shots/ruled.jpg) **ruled**: typewriter type on a ruled index card | ![Signal theme: condensed black headline and one orange label](site/shots/signal.jpg) **signal**: Swiss poster, loud headline |

More in [skills/__NAME__/references/themes.md](skills/__NAME__/references/themes.md).

## Use the CLI

From a clone, run `node cli/__NAME__.mjs <command>`.

```text
__NAME__ validate <card.json>
__NAME__ render   <card.json> [--theme ruled|signal] [--paper a6|a4|letter] [--out card.html]
__NAME__ preview  <card.json> [--themes a,b] [--out previews.html]
__NAME__ pdf      <card.html> [--out card.pdf]    # only when Playwright is installed
__NAME__ themes
```

The input format is in [skills/__NAME__/references/schema.md](skills/__NAME__/references/schema.md) and [schema/__NAME__.schema.json](schema/__NAME__.schema.json). The example in [examples/](examples/) is fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
