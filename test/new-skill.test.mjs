// Template only: new-skill.mjs deletes this file when it runs.
// Copies the repository to a temp folder, renames it, and checks the result works.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRepo } from 'skill-kit';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = (s) => `__${s}__`; // built from parts so the script does not rewrite these

test('new-skill.mjs renames every placeholder and the result passes its checks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-skill-'));
  fs.cpSync(root, dir, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules|\.cache)$/.test(src) });
  const node = (args) => spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8' });

  const bad = node(['scripts/new-skill.mjs', '--name', 'Bad Name', '--title', 'X', '--tagline', 'Y.']);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /kebab-case/);

  const r = node(['scripts/new-skill.mjs', '--name', 'demo-md', '--title', 'Demo & "Co"', '--tagline', 'Notes <in>, a page out.']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(!fs.existsSync(path.join(dir, 'scripts/new-skill.mjs')), 'deletes itself');
  assert.ok(!fs.existsSync(path.join(dir, 'test/new-skill.test.mjs')), 'deletes its test');
  assert.ok(fs.existsSync(path.join(dir, 'skills/demo-md/scripts/demo-md.mjs')));
  assert.ok(fs.existsSync(path.join(dir, 'cli/demo-md.mjs')));
  assert.ok(fs.existsSync(path.join(dir, 'schema/demo-md.schema.json')));

  // Escaped for each file type.
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, '.claude-plugin/plugin.json'), 'utf8')).displayName, 'Demo & "Co"');
  assert.match(fs.readFileSync(path.join(dir, 'site/index.html'), 'utf8'), /<h1>Notes &lt;in&gt;, a page out\.<\/h1>/);

  const left = node(['-e', `
    const fs=require('fs'),p=require('path');let n=[];
    (function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);
      if(e.isDirectory())w(f);else if(/\\.(mjs|json|md|html|css|svg|xml|txt|yml)$/.test(f)&&/${T('NAME')}|${T('TITLE')}|${T('TAGLINE')}/.test(fs.readFileSync(f,'utf8')))n.push(f)}})('.');
    console.log(n.join('\\n'))`]);
  assert.equal(left.stdout.trim(), '', 'no placeholders left');

  const v = node(['cli/demo-md.mjs', 'validate', 'examples/seed-swap.json']);
  assert.equal(v.status, 0, v.stderr);
  // The repo check lives in skill-kit now; run it on the renamed copy.
  const check = checkRepo({ root: dir, log: () => {} });
  assert.deepEqual(check.problems, []);
  // The print adapter was renamed with everything else and still lists every case.
  const adapter = fs.readFileSync(path.join(dir, 'scripts/print-cases.mjs'), 'utf8');
  assert.match(adapter, /skills\/demo-md\/scripts\/lib\/render\.mjs/);

  assert.equal(node(['scripts/new-skill.mjs', '--help']).status, 1, 'the script is gone');
  fs.rmSync(dir, { recursive: true, force: true });
});
