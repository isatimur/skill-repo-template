#!/usr/bin/env node
// Turn this template into a real skill repository, then delete this script.
//
//   node scripts/new-skill.mjs --name menu-md --title "Menu" --tagline "Rough notes to a print-ready menu."
//
// What it does:
//   1. Checks the inputs: --name is kebab-case, --title and --tagline are one line each.
//   2. Replaces __NAME__, __TITLE__ and __TAGLINE__ in every text file, escaped for
//      the file type (JSON strings, HTML text, plain text elsewhere).
//   3. Renames every file and folder whose name holds __NAME__. The print adapter
//      (scripts/print-cases.mjs) gets the same replacements as any other file.
//   4. Deletes itself and test/new-skill.test.mjs, then lists any token left over.
// Add --dry-run to see what would change without touching a file.
// Images (og.png, icons, shots) still show the old text: run npm run site and npm run og after.
import { readdirSync, readFileSync, writeFileSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', '.cache']);
const TEXT = /\.(mjs|js|cjs|json|md|html|css|svg|xml|txt|yml|yaml)$|^(LICENSE|\.gitignore|\.npmignore)$/;
const SELF_FILES = [SELF, path.join(ROOT, 'test', 'new-skill.test.mjs')];

function parse(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) out[a.slice(2, eq)] = a.slice(eq + 1);
      else out[a.slice(2)] = argv[++i];
    }
  }
  return out;
}

function die(msg) {
  process.stderr.write(`new-skill: ${msg}\n`);
  process.exit(1);
}

const args = parse(process.argv.slice(2));
if (args.help) {
  process.stdout.write('Usage: node scripts/new-skill.mjs --name <kebab-name> --title "<Title>" --tagline "<One sentence.>" [--dry-run]\n');
  process.exit(0);
}
const name = String(args.name ?? '').trim();
const title = String(args.title ?? '').trim();
const tagline = String(args.tagline ?? '').trim();
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) die(`--name must be kebab-case, 64 characters at most (got "${name}")`);
if (!title || /[\r\n]/.test(title) || title.length > 60) die('--title must be one line, 1 to 60 characters');
if (!tagline || /[\r\n]/.test(tagline) || tagline.length > 160) die('--tagline must be one line, 1 to 160 characters');
if (!/[.!?]$/.test(tagline)) die('--tagline must be a full sentence that ends with a full stop');

const values = { __NAME__: name, __TITLE__: title, __TAGLINE__: tagline };
const TOKEN = /__(NAME|TITLE|TAGLINE)__/g;
const HAS_TOKEN = /__(NAME|TITLE|TAGLINE)__/; // no /g: .test() must not keep state
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (s) => JSON.stringify(s).slice(1, -1);
function escaperFor(file) {
  if (/\.json$/.test(file)) return json;
  if (/\.(html|svg|xml)$/.test(file)) return html;
  if (/\.(yml|yaml)$/.test(file)) return (s) => s.replace(/"/g, '\\"');
  return (s) => s;
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const p = path.join(dir, entry.name);
    out.push(p);
    if (entry.isDirectory()) walk(p, out);
  }
  return out;
}

if (!walk(ROOT).some((p) => p.includes('__NAME__'))) die('no __NAME__ paths found; this repository is already renamed');

// 1. Replace tokens in file contents.
const all = walk(ROOT);
let edited = 0;
for (const file of all) {
  if (SELF_FILES.includes(file) || !statSync(file).isFile() || !TEXT.test(path.basename(file))) continue;
  const before = readFileSync(file, 'utf8');
  if (!HAS_TOKEN.test(before)) continue;
  const esc = escaperFor(file);
  const after = before.replace(TOKEN, (t) => esc(values[t]));
  edited++;
  console.log(`edit   ${path.relative(ROOT, file)}`);
  if (!args.dryRun) writeFileSync(file, after);
}

// 2. Rename paths, deepest first so parents move last.
const toRename = all.filter((p) => path.basename(p).includes('__NAME__')).sort((a, b) => b.length - a.length);
for (const from of toRename) {
  const to = path.join(path.dirname(from), path.basename(from).replaceAll('__NAME__', name));
  console.log(`rename ${path.relative(ROOT, from)} -> ${path.relative(ROOT, to)}`);
  if (!args.dryRun) renameSync(from, to);
}

if (args.dryRun) {
  console.log(`dry run: would edit ${edited} files and rename ${toRename.length} paths`);
  process.exit(0);
}

// 3. Remove the template-only files.
for (const f of SELF_FILES) rmSync(f, { force: true });

// 4. Report anything left.
const left = [];
for (const file of walk(ROOT)) {
  if (HAS_TOKEN.test(path.basename(file))) left.push(path.relative(ROOT, file));
  else if (statSync(file).isFile() && TEXT.test(path.basename(file)) && HAS_TOKEN.test(readFileSync(file, 'utf8'))) left.push(path.relative(ROOT, file));
}
if (left.length) die(`placeholders remain in:\n  ${left.join('\n  ')}`);

console.log(`
done: ${name} ("${title}"). Edited ${edited} files, renamed ${toRename.length} paths.
Next:
  1. npm install                        fetches skill-kit (print check, shots, og, repo check)
     npm test && npm run check          the renamed demo must pass as-is
  2. Replace the demo engine in skills/${name}/scripts/ with your document
  3. npm run site && npm run og         real shots, og.png and icons
  4. Work through TEMPLATE.md before the first release`);
