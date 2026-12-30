#!/usr/bin/env node
// Dependency-free self-check for this repository.
//
// pt is prose, so the things that can actually rot are the contract files:
// the SKILL.md frontmatter, the mode list drifting out of sync between
// SKILL.md / references / both READMEs, dead relative links, a changelog that
// forgot the version being shipped, and CRLF sneaking into Markdown.
//
//   node scripts/validate.mjs
//
// Exit code 0 = clean, 1 = at least one problem.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MODES = ['bug', 'del', 'fast', 'check', 'inv', 'mut', 'research'];

const problems = [];
const checked = [];
const fail = (msg) => problems.push(msg);
const ok = (msg) => checked.push(msg);

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const has = (p) => existsSync(join(ROOT, p));

// ---------------------------------------------------------------- frontmatter
if (!has('SKILL.md')) {
  fail('SKILL.md is missing');
} else {
  const skill = read('SKILL.md');
  const m = skill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) {
    fail('SKILL.md: no YAML frontmatter block');
  } else {
    const fm = m[1];
    const field = (key) => {
      const hit = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
      return hit ? hit[1].trim().replace(/^["']|["']$/g, '') : null;
    };

    const name = field('name');
    if (name !== 'pt') fail(`SKILL.md: name should be "pt", got ${JSON.stringify(name)}`);

    const description = field('description');
    if (!description) fail('SKILL.md: description is missing');
    else if (description.length > 1024) fail(`SKILL.md: description is ${description.length} chars (limit 1024)`);
    else if (!MODES.every((mode) => description.includes(mode))) {
      fail('SKILL.md: description does not mention every mode');
    } else ok('frontmatter: name/description');

    if (!field('argument-hint')) fail('SKILL.md: argument-hint is missing');

    const disable = fm.match(/^disable-model-invocation:\s*(\S+)$/m);
    if (!disable || disable[1] !== 'true') fail('SKILL.md: disable-model-invocation must be true (manual-only skill)');
    else ok('frontmatter: manual invocation only');

    const version = fm.match(/^\s+version:\s*["']?([^"'\s]+)["']?\s*$/m);
    if (!version) {
      fail('SKILL.md: metadata.version is missing');
    } else {
      const changelog = has('CHANGELOG.md') ? read('CHANGELOG.md') : '';
      if (!changelog.includes(`## [${version[1]}]`)) {
        fail(`CHANGELOG.md: no "## [${version[1]}]" entry for metadata.version`);
      } else ok(`version ${version[1]} covered by CHANGELOG.md`);
    }

    // Mode list must match the canonical set, in both directions.
    const declared = [...skill.matchAll(/^- \*\*`(\w+)`\*\*/gm)].map((x) => x[1]);
    const missing = MODES.filter((mode) => !declared.includes(mode));
    const extra = declared.filter((mode) => !MODES.includes(mode));
    if (declared.length === 0) fail('SKILL.md: no mode entries found (expected "- **`bug`** …")');
    else {
      if (missing.length) fail(`SKILL.md: modes missing from the mode list: ${missing.join(', ')}`);
      if (extra.length) fail(`SKILL.md: unknown modes: ${extra.join(', ')} — update MODES in scripts/validate.mjs when adding a mode`);
      if (!missing.length && !extra.length) ok(`SKILL.md: ${declared.length} modes`);
    }
  }
}

// ------------------------------------------------- mode parity across the docs
for (const doc of ['README.md', 'README_zh.md', 'references/modes.md']) {
  if (!has(doc)) {
    fail(`${doc} is missing`);
    continue;
  }
  const text = read(doc);
  const absent = MODES.filter((mode) =>
    doc === 'references/modes.md' ? !new RegExp(`^##\\s+\`${mode}\``, 'm').test(text) : !text.includes('`' + mode + '`'),
  );
  if (absent.length) fail(`${doc}: does not document: ${absent.join(', ')}`);
  else ok(`${doc}: all modes documented`);
}

// ----------------------------------------------------------------- evals shape
if (!has('evals/evals.json')) {
  fail('evals/evals.json is missing');
} else {
  try {
    const evals = JSON.parse(read('evals/evals.json'));
    if (!Array.isArray(evals.trigger_evals) || evals.trigger_evals.length === 0) fail('evals: trigger_evals is empty');
    if (!Array.isArray(evals.task_evals) || evals.task_evals.length === 0) fail('evals: task_evals is empty');
    const uncovered = MODES.filter(
      (mode) => !evals.task_evals.some((e) => String(e.id || '').includes(mode) || String(e.prompt || '').includes(`/pt ${mode}`)),
    );
    if (uncovered.length) fail(`evals: no task eval for: ${uncovered.join(', ')}`);
    else ok(`evals: ${evals.trigger_evals.length} trigger / ${evals.task_evals.length} task cases`);
  } catch (err) {
    fail(`evals/evals.json: ${err.message}`);
  }
}

// ---------------------------------------------------------------- relative links
const mdFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(join(ROOT, dir))) {
    if (entry === '.git' || entry === 'node_modules' || entry === '.tmp' || entry === '.alma-snapshots') continue;
    const rel = dir ? `${dir}/${entry}` : entry;
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel);
    else if (rel.endsWith('.md')) mdFiles.push(rel);
  }
};
walk('');

let linkCount = 0;
for (const file of mdFiles) {
  const text = read(file);
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^(https?:|mailto:|alma:|#)/.test(target)) continue;
    const path = decodeURIComponent(target.split('#')[0]);
    if (!path) continue;
    linkCount += 1;
    const resolved = resolve(ROOT, dirname(file), path);
    if (!existsSync(resolved)) fail(`${file}: broken link → ${target}`);
  }
}
if (!problems.length) ok(`links: ${linkCount} relative links resolve`);

// ----------------------------------------------------------------- LF endings
const textFiles = mdFiles.concat(['evals/evals.json', 'scripts/validate.mjs']);
const crlf = textFiles.filter((f) => existsSync(join(ROOT, f)) && read(f).includes('\r\n'));
if (crlf.length) fail(`CRLF line endings in: ${crlf.join(', ')} (see .gitattributes)`);
else ok(`line endings: LF in ${textFiles.length} text files`);

// -------------------------------------------------------------------- report
const rel = (p) => relative(process.cwd(), join(ROOT, p)).replace(/\\/g, '/') || p;
for (const line of checked) console.log(`  ok  ${line}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(`  FAIL  ${p}`);
  process.exit(1);
}
console.log(`\npt: ${rel('SKILL.md')} and docs are consistent.`);
