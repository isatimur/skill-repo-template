// Engine tests: validation, rendering, notes parsing, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/__NAME__/scripts/lib/validate.mjs';
import { renderCard, renderPreview } from '../skills/__NAME__/scripts/lib/render.mjs';
import { notesToHtml, textDir, langDir, esc } from '../skills/__NAME__/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/__NAME__/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/__NAME__/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Seed swap', body: 'Bring seeds.' };

test('there is at least one example, and every example is valid', () => {
  assert.ok(examples.length > 0);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ body: 'x' }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x', body: '   ' }).errors.join(), /"body" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, footer: 5 }).errors.join(), /"footer" must be text/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
  assert.equal(validate({ ...base, body: 'x'.repeat(700) }).warnings.length, 1);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, kicker: '🌱'.repeat(40) }).errors, []);
  assert.equal(validate({ ...base, kicker: '🌱'.repeat(41) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/__NAME__.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/__NAME__/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/__NAME__.schema.json to skills/__NAME__/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('notes: paragraphs, lists and line breaks', () => {
  const html = notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml('a\r\n\r\nb'), '<p dir="auto">a</p>\n<p dir="auto">b</p>');
  assert.equal(notesToHtml(''), '');
});

test('render: one card, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderCard(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="card /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Seed swap<\/title>/);
    }
  }
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderCard({ ...base, theme: 'signal' }), /theme-signal/);
  assert.match(renderCard({ ...base, theme: 'signal' }, { theme: 'ruled' }), /class="card theme-ruled"/);
  assert.throws(() => renderCard(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderCard(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderCard(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderCard(base), /fonts\.googleapis/);
});

test('preview: one card per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['signal'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = { title: 'تبادل البذور يوم السبت', body: 'أحضر البذور.\n\n- ملصق\n- ظرف', lang: 'ar' };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderCard(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="card-title" dir="auto">تبادل البذور يوم السبت<\/h1>/);
  const jp = renderCard({ title: '種の交換会', body: '土曜日の十時から。' });
  assert.match(jp, /種の交換会/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
