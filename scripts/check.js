#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
let failures = 0;

function ok(msg) {
  console.log('✓ ' + msg);
}
function fail(msg) {
  console.error('✗ ' + msg);
  failures++;
}

// 1. JS syntax checks
const jsFiles = [
  'data.js',
  'service-worker.js',
  ...fs.readdirSync(path.join(ROOT, 'js'))
    .filter((f) => f.endsWith('.js'))
    .sort()
    .map((f) => path.join('js', f))
];

for (const rel of jsFiles) {
  const full = path.join(ROOT, rel);
  try {
    const src = fs.readFileSync(full, 'utf8');
    new vm.Script(src, { filename: rel });
  } catch (err) {
    fail(`Syntax error in ${rel}: ${err.message}`);
  }
}
ok(`Syntax checked ${jsFiles.length} JS files`);

// 2. HTML duplicate IDs & JS $() ID coverage
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const htmlIds = [];
const htmlIdCounts = Object.create(null);
for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
  const id = m[1];
  htmlIds.push(id);
  htmlIdCounts[id] = (htmlIdCounts[id] || 0) + 1;
}
const dupIds = Object.keys(htmlIdCounts).filter((id) => htmlIdCounts[id] > 1);
if (dupIds.length) {
  fail('Duplicate HTML IDs: ' + dupIds.join(', '));
} else {
  ok(`No duplicate HTML IDs (${htmlIds.length} unique)`);
}

const dynamicIds = new Set(['copyseed']);
const jsIdRefs = new Set();
for (const rel of jsFiles.filter((f) => f.startsWith('js/'))) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const m of src.matchAll(/\$\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    jsIdRefs.add(m[1]);
  }
}
const missingIds = [...jsIdRefs].filter((id) => !htmlIdCounts[id] && !dynamicIds.has(id));
if (missingIds.length) {
  fail('Missing HTML IDs referenced by js/*.js: ' + missingIds.join(', '));
} else {
  ok(`All ${jsIdRefs.size} DOM ID lookups verified`);
}

// 3. Service Worker PRECACHE completeness & existence on disk
const swSrc = fs.readFileSync(path.join(ROOT, 'service-worker.js'), 'utf8');
const versionMatch = swSrc.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
if (!versionMatch) {
  fail('Missing VERSION constant in service-worker.js');
} else {
  ok(`Service Worker VERSION = ${versionMatch[1]}`);
}

const precacheMatch = swSrc.match(/const\s+PRECACHE\s*=\s*(\[[\s\S]*?\]);/);
if (!precacheMatch) {
  fail('Could not parse PRECACHE array in service-worker.js');
} else {
  const precache = JSON.parse(precacheMatch[1]);
  const precacheSet = new Set(precache.map((p) => p.replace(/^\.\//, '')));

  // Check every precached file exists on disk
  for (const item of precache) {
    if (item === './') continue;
    const rel = item.replace(/^\.\//, '');
    if (!fs.existsSync(path.join(ROOT, rel))) {
      fail(`PRECACHE entry missing on disk: ${item}`);
    }
  }

  // Collect all local assets referenced in index.html (excluding splash screens, which iOS caches natively)
  const expectedAssets = new Set(['index.html', 'rules.js']);
  for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) {
    if (!/^https?:\/\//.test(m[1])) expectedAssets.add(m[1].replace(/^\.\//, ''));
  }
  for (const m of html.matchAll(/<link\b([^>]+)>/g)) {
    const attrs = m[1];
    const relM = attrs.match(/\brel="([^"]+)"/);
    const hrefM = attrs.match(/\bhref="([^"]+)"/);
    if (!relM || !hrefM) continue;
    if (relM[1] === 'apple-touch-startup-image') continue;
    if (/^https?:\/\//.test(hrefM[1])) continue;
    expectedAssets.add(hrefM[1].replace(/^\.\//, ''));
  }

  const missingFromPrecache = [...expectedAssets].filter((a) => !precacheSet.has(a));
  if (missingFromPrecache.length) {
    fail('Assets referenced by app but missing from SW PRECACHE: ' + missingFromPrecache.join(', '));
  } else {
    ok(`All ${expectedAssets.size} core app assets are precached (${precache.length} total PRECACHE entries exist on disk)`);
  }

  // Verify VERSION was bumped if cached assets have uncommitted changes compared to HEAD
  try {
    const diffOut = execSync('git diff --name-only HEAD', { cwd: ROOT, encoding: 'utf8' }).trim();
    if (diffOut) {
      const changed = diffOut.split('\n').filter(Boolean);
      const cachedChanged = changed.some((f) => f !== 'service-worker.js' && precacheSet.has(f));
      if (cachedChanged) {
        const headSw = execSync('git show HEAD:service-worker.js', { cwd: ROOT, encoding: 'utf8' });
        const headVer = (headSw.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/) || [])[1];
        if (headVer && versionMatch && headVer === versionMatch[1]) {
          fail(`Cached assets modified since HEAD, but SW VERSION is still ${headVer}`);
        } else if (headVer && versionMatch) {
          ok(`SW VERSION bumped (${headVer} -> ${versionMatch[1]})`);
        }
      }
    }
  } catch (e) {
    // Ignore if git metadata is unavailable
  }
}

// 4. Verify no leftover references to removed monolithic app.js
if (html.includes('src="app.js"') || swSrc.includes('"./app.js"')) {
  fail('Leftover reference to legacy root app.js found');
}

if (failures > 0) {
  console.error(`\nCheck failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll checks passed.');
