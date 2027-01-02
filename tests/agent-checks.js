#!/usr/bin/env node
// Basic shared checks for human and AI contributors (Claude, Codex).
// Run from the repository root: node tests/agent-checks.js
// It only reads files. It never edits data, never goes online and needs no dependencies.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const root = process.cwd();
const errors = [];
const notes = [];
const fail = msg => errors.push(msg);
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exists = f => fs.existsSync(path.join(root, f));

// Files that git tracks (falls back to a directory walk outside git).
function trackedFiles() {
  try {
    return execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  } catch {
    const out = [];
    const walk = dir => {
      for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
        if (e.name === '.git' || e.name === 'node_modules') continue;
        const rel = dir ? dir + '/' + e.name : e.name;
        e.isDirectory() ? walk(rel) : out.push(rel);
      }
    };
    walk('');
    return out;
  }
}
const files = trackedFiles();

// 1. Shared agent files.
for (const f of ['AGENTS.md', 'CLAUDE.md', 'CHANGELOG.md']) if (!exists(f)) fail('Missing ' + f);
if (exists('CLAUDE.md') && !/^@AGENTS\.md\s*$/m.test(read('CLAUDE.md'))) fail('CLAUDE.md must import AGENTS.md with the line @AGENTS.md');

// 2. Every local script, stylesheet and image referenced by the HTML pages exists.
const pages = files.filter(f => f.endsWith('.html'));
for (const page of pages) {
  const html = read(page);
  const dir = path.dirname(page);
  for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"'#]+)["']/g)) {
    const ref = m[1].split('?')[0];
    if (!ref || /^(?:[a-z]+:|\/\/|mailto:|tel:)/i.test(ref) || ref.startsWith('/')) continue;
    const target = path.normalize(path.join(dir, decodeURIComponent(ref)));
    if (ref.endsWith('/')) { if (!exists(path.join(target, 'index.html'))) fail(page + ': missing page ' + ref); continue; }
    if (!exists(target)) fail(page + ': missing local file ' + ref);
  }
}

// 3. JavaScript syntax (parse only, nothing runs).
for (const f of files.filter(f => f.endsWith('.js'))) {
  try { new vm.Script(read(f), { filename: f }); } catch (e) { fail('Syntax error in ' + f + ': ' + e.message); }
}

// 4. Data integrity after every data overlay, in the order index.html loads them.
if (exists('index.html')) {
  const order = [...read('index.html').matchAll(/<script[^>]*\bsrc\s*=\s*["'](data\/[^"'?]+\.js)/g)].map(m => m[1]);
  if (order.length) {
    const ctx = { console: { log() {}, warn() {}, error() {} } };
    ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
    vm.createContext(ctx);
    let loaded = true;
    for (const f of order) {
      try { vm.runInContext(read(f), ctx, { filename: f }); }
      catch (e) { loaded = false; fail('Could not load ' + f + ' as the page does: ' + e.message); }
    }
    if (loaded) {
      const get = name => { try { return vm.runInContext('typeof ' + name + ' === "undefined" ? undefined : ' + name, ctx); } catch { return undefined; } };
      const people = get('PEOPLE'), records = get('RECORDS'), missing = get('MISSING');
      if (!people || !Array.isArray(records)) fail('PEOPLE or RECORDS not defined after loading data files');
      else {
        const ids = new Set();
        const bilingual = v => Array.isArray(v) && v.length === 2;
        for (const r of records) {
          if (ids.has(r.id)) fail('Duplicate record ID ' + r.id);
          ids.add(r.id);
          for (const k of ['title', 'text', 'notes']) if (!bilingual(r[k])) fail('Record ' + r.id + ': ' + k + ' must be [Hebrew, English]');
          for (const p of r.people || []) if (!people[p.person]) fail('Record ' + r.id + ': unknown person ' + p.person);
          for (const rel of r.relations || []) for (const key of [...(rel.pair || []), ...(rel.children || [])]) if (!people[key]) fail('Record ' + r.id + ': unknown relation person ' + key);
          for (const key of ['scan', 'image']) if (typeof r[key] === 'string' && r[key] && !/^https:\/\//.test(r[key]) && !exists(r[key])) fail('Record ' + r.id + ': missing ' + key + ' file ' + r[key]);
          for (const url of Object.values(r.links || {})) if (url && !/^https:\/\//.test(url)) fail('Record ' + r.id + ': source link is not https: ' + url);
        }
        for (const r of records) for (const key of r.related || []) if (!ids.has(key)) fail('Record ' + r.id + ': unknown related record ' + key);
        for (const [key, p] of Object.entries(people)) if (!bilingual(p.name)) fail('Person ' + key + ': name must be [Hebrew, English]');
        notes.push(Object.keys(people).length + ' people, ' + records.length + ' records, ' + records.filter(r => r.scan).length + ' scans' + (Array.isArray(missing) ? ', ' + missing.length + ' research leads' : ''));
      }
    }
  }
}

// 5. Privacy and analytics guards for a public repository.
const privateName = /(^|\/)(private|\.private|secrets?)(\/|$)|\.private\.|(^|\/)\.env(\.|$)|\.(pem|key|p12|pfx|ged|gedcom)$/i;
for (const f of files) if (privateName.test(f)) fail('File looks private or secret and must not be in the public repo: ' + f);
const secretText = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-ant-[A-Za-z0-9_-]{10,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\bAKIA[0-9A-Z]{16}\b/;
for (const f of files.filter(f => /\.(js|html|md|json|ya?ml|txt|css)$/i.test(f))) if (secretText.test(read(f))) fail('Possible secret or token in ' + f);
for (const page of pages) {
  const html = read(page);
  if (/googletagmanager\.com\/gtag\/js/i.test(html)) fail(page + ': Google Analytics must load only through analytics-privacy.js after opt-in');
}
if (exists('analytics-privacy.js')) {
  const a = read('analytics-privacy.js');
  if (!/ga-disable-/.test(a) || !/consent/i.test(a)) fail('analytics-privacy.js lost its opt-in guard (ga-disable / consent)');
}
if (exists('index.html') && !/Content-Security-Policy/i.test(read('index.html'))) fail('index.html lost its Content-Security-Policy meta tag');

// 6. GitHub Pages runs Jekyll when there is no .nojekyll file: Liquid tags in Markdown can break the build.
if (!exists('.nojekyll')) {
  for (const f of files.filter(f => f.endsWith('.md') && !f.startsWith('.') && !f.includes('/.'))) {
    if (/\{\{|\{%/.test(read(f))) fail(f + ': contains {{ or {% which Jekyll on GitHub Pages would try to run');
  }
}

for (const n of notes) console.log(n);
if (errors.length) {
  console.error(errors.length + ' problem(s):\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('agent-checks: OK (' + files.length + ' files checked)');
