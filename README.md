# pt

[简体中文](README_zh.md) | English

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**A seven-mode command set for coding agents, invoked by hand.** Each mode swaps the agent's default helpfulness for one hard discipline: reproduce before you fix, delete before you abstract, profile before you optimize, run it before you claim it works.

## What this is

`pt` is one Agent Skill — a single `SKILL.md`, no scripts to run, no dependencies. You type `/pt <mode> <target>` and the agent stops improvising and follows that mode's rule to the end.

Nothing auto-triggers. The frontmatter sets `disable-model-invocation: true`, so the skill only runs when you ask for it.

Why modes instead of one long "please be rigorous" paragraph: a mode gives the agent a **stopping condition**. "Optimize this" never ends; "get the measured number down toward 100× or the real ceiling, and show before/after" ends.

## Modes

| Mode | Reach for it when | The rule | Done when |
| --- | --- | --- | --- |
| `bug` | Something is broken and you want the cause, not a patch | Write a failing reproduction first, then fix the first point that made the wrong decision — no downstream guards, no swallowed errors | The reproduction went red → green and stays in the test suite |
| `del` | The module got fat | Delete toward half the code: dead branches, single-caller wrappers, speculative layers, workaround comments | Behaviour unchanged, everything passes, and the deletion list is reported |
| `fast` | It feels slow | Profile first, then optimize toward 100× (or the real algorithmic/hardware ceiling) | Before/after measurements plus an explanation of what now limits it |
| `check` | You just changed something | Stop saying "works" — start the app and walk the key paths like a real user | Real output, screenshots or artifacts you can re-inspect |
| `inv` | State machines, concurrency, money, queues | List the invariants that must never break, then prove each one | Every invariant has evidence, or a failing counter-example and a stress script |
| `mut` | You suspect the tests are theatre | Plant 5–8 obvious fake bugs, run the suite, look at what slips through | Missed mutants listed, tests tightened, every fake bug reverted |
| `research` | Before a new feature or a stack choice | Read the project's own principles and constraints, then collect evidence for 2–3 paths | Measured data and one recommendation — no pure armchair reasoning |

`SKILL.md` is written in Chinese; the table above is an English paraphrase. Full per-mode detail — done criteria, how each mode fails, report shape — is in [`references/modes.md`](references/modes.md).

## Install

Copy or symlink this repository into your agent's skill directory.

```bash
git clone https://github.com/Shirolin/poteto-skill.git ~/skills/pt

ln -s ~/skills/pt ~/.claude/skills/pt          # Claude Code
ln -s ~/skills/pt ~/.config/alma/skills/pt     # Alma
```

Windows (PowerShell):

```powershell
git clone https://github.com/Shirolin/poteto-skill.git "$HOME\skills\pt"
New-Item -ItemType SymbolicLink -Path "$HOME\.claude\skills\pt" -Target "$HOME\skills\pt"
```

Or install it from the magpie Library. The agent picks up `SKILL.md` and `references/` on its own.

## Usage

```text
/pt bug 复制按钮偶发失败，先复现再修根因
/pt del src/export/
/pt fast 100× 列表首屏渲染
/pt check
/pt inv 订单状态流转
/pt mut tests/tiers/tier1_features.test.ts
/pt research 用 IndexedDB 还是 OPFS 做缓存
```

With no argument the skill lists the seven modes with the right moment for each, then asks which one to run.

## Repository structure

```text
pt/
├── SKILL.md                    # The skill: frontmatter + the seven mode rules
├── references/
│   └── modes.md                # Per-mode guide: done criteria, failure modes, report shape
├── evals/
│   └── evals.json              # Trigger and task evaluation cases
├── scripts/
│   └── validate.mjs            # Repo self-check: frontmatter, mode parity, links, LF endings
├── .github/
│   ├── workflows/validate.yml  # CI: runs scripts/validate.mjs
│   ├── dependabot.yml          # Weekly GitHub Actions updates
│   └── ISSUE_TEMPLATE/bug_report.yml
├── CHANGELOG.md                # Keep a Changelog
├── CONTRIBUTING.md
├── LICENSE                     # MIT
└── .gitattributes / .gitignore
```

## Design principles

- **Rules, not advice.** Every mode is phrased so you can check it afterwards — "the same test goes green", "half the lines", "a number before and after". A sentence that output cannot settle does not belong in a mode.
- **Manual invocation only.** Judging *when* to rewrite, delete half a module, or plant fake bugs belongs to the person holding the repo, not the model.
- **No code, no state.** The skill is prose. Nothing to install, nothing to version-lock, nothing that breaks when a browser or CLI changes.
- **Short here, deep there.** `SKILL.md` has to stay loadable in every conversation; the depth lives in `references/modes.md`.

## Compatibility

Any agent that reads `SKILL.md` — Claude Code, Alma, and compatible CLIs. `disable-model-invocation: true` needs a client that supports manual-only invocation; where the flag is ignored the modes still work, the skill just becomes auto-triggerable.

## Testing

```bash
node scripts/validate.mjs
```

CI runs the same check on Node 24. It verifies the frontmatter, that the seven modes exist in `SKILL.md` and in both READMEs, that relative links resolve, and that the changelog covers the current version.

## License

[MIT](LICENSE)
