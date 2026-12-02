# Card JSON

One card is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 characters | The headline. |
| `body` | yes | text | 1200 characters | The notes. See the rules below. |
| `kicker` | no | text | 40 characters | A short label above the title, such as a place or a date. |
| `footer` | no | text | 120 characters | One line at the foot of the card. |
| `theme` | no | `ruled` or `signal` | | Default `ruled`. See [themes.md](themes.md). |
| `paper` | no | `a6`, `a4` or `letter` | | Default `a6`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## Body rules

- A blank line starts a new paragraph.
- When every line of a block starts with `- `, the block is a list.
- A single line break inside a paragraph stays a line break.
- All text is escaped. HTML in the notes shows as text; it never runs.

Over 600 characters, `validate` warns: the text shrinks to fit the page.

## Example

```json
{
  "title": "Seed swap on Saturday",
  "kicker": "Fernhill Allotments · Plot 14",
  "body": "Bring what you saved from last summer.\n\n- Label each envelope with the plant and the year\n- Beans and squash go fast, so come early",
  "footer": "Saturday 14 March · 10:00 to 12:00",
  "theme": "ruled",
  "paper": "a6",
  "lang": "en"
}
```
