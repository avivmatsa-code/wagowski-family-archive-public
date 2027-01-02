#!/usr/bin/env node
// Negative tests for tests/agent-checks.js on small temporary fixtures.
// Run from the repository root: node tests/agent-checks.selftest.js
// Builds a minimal healthy site, confirms it passes, then breaks one thing at a time
// and confirms each broken copy fails with the expected message. Touches nothing in the repo.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const checker = path.resolve(__dirname, 'agent-checks.js');
const base = {
  'AGENTS.md': '# AGENTS\n',
  'CLAUDE.md': '@AGENTS.md\n',
  'CHANGELOG.md': '# CHANGELOG\n',
  '.nojekyll': '',
  'index.html': '<!doctype html><html lang="he" dir="rtl"><head>' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'">' +
    '<script defer src="data/people.js?v=1"></script><script defer src="data/records.js?v=1"></script>' +
    '<script defer src="analytics-privacy.js?v=1"></script></head><body>' +
    '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js"></script></body></html>',
  'analytics-privacy.js': "const key = 'archive-analytics-consent-v1:x'; window['ga-disable-x'] = true;\n",
  'data/people.js': 'const PEOPLE = {"a": {"name": ["א", "A"]}};\n',
  'data/records.js': 'const RECORDS = [{"id": "R1", "title": ["א", "A"], "text": ["א", "A"], "notes": ["א", "A"], "people": [{"person": "a"}], "related": [], "links": {"src": "https://example.org/r1"}}];\n'
};

const cases = [
  ['healthy fixture passes', f => f, null],
  ['no data scripts in index.html', f => { f['index.html'] = f['index.html'].replace(/<script defer src="data\/[^"]+"><\/script>/g, ''); }, 'loads no data/*.js'],
  ['analytics-privacy.js missing from HTML and repo', f => { delete f['analytics-privacy.js']; f['index.html'] = f['index.html'].replace('<script defer src="analytics-privacy.js?v=1"></script>', ''); }, 'Missing analytics-privacy.js'],
  ['analytics-privacy.js not loaded by index.html', f => { f['index.html'] = f['index.html'].replace('<script defer src="analytics-privacy.js?v=1"></script>', ''); }, 'does not load analytics-privacy.js'],
  ['index.html missing', f => { delete f['index.html']; }, 'Missing index.html'],
  ['Cloudflare beacon removed', f => { f['index.html'] = f['index.html'].replace(/<script type="module"[^>]*><\/script>/, ''); }, 'Cloudflare'],
  ['CSP removed', f => { f['index.html'] = f['index.html'].replace(/<meta http-equiv[^>]*>/, ''); }, 'Content-Security-Policy'],
  ['RECORDS empty', f => { f['data/records.js'] = 'const RECORDS = [];\n'; }, 'RECORDS is missing or empty'],
  ['unknown person', f => { f['data/records.js'] = f['data/records.js'].replace('"person": "a"', '"person": "zz"'); }, 'unknown person'],
  ['CLAUDE.md does not import AGENTS.md', f => { f['CLAUDE.md'] = 'hello\n'; }, 'CLAUDE.md must import'],
  ['.env file present', f => { f['.env'] = 'X=1\n'; }, 'looks private or secret'],
  ['Liquid tag in Markdown without .nojekyll', f => { delete f['.nojekyll']; f['CHANGELOG.md'] += '{{ x }}\n'; }, 'Jekyll']
];

let failed = 0;
for (const [name, mutate, expected] of cases) {
  const files = JSON.parse(JSON.stringify(base));
  mutate(files);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-checks-'));
  try {
    for (const [rel, body] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
      fs.writeFileSync(path.join(dir, rel), body);
    }
    const r = spawnSync(process.execPath, [checker], { cwd: dir, encoding: 'utf8' });
    const out = r.stdout + r.stderr;
    const ok = expected === null ? r.status === 0 : r.status !== 0 && out.includes(expected);
    console.log((ok ? 'PASS ' : 'FAIL ') + name);
    if (!ok) { failed++; console.log(out.trim().split('\n').map(l => '    ' + l).join('\n')); }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
if (failed) { console.error(failed + ' self-test case(s) failed'); process.exit(1); }
console.log('agent-checks self-test: OK (1 healthy fixture + ' + (cases.length - 1) + ' broken cases)');
