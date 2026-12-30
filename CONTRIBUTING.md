# Contributing to pt

Thanks for considering a contribution to **pt**.

## What this repository is

One `SKILL.md` (Chinese) plus docs. There is no runtime code, no build step, no dependencies. Everything you change here is prose that an agent will read and follow, so the bar is different from a normal repo: a sentence that reads well but cannot be checked is a bug.

## Development setup

```bash
git clone https://github.com/Shirolin/poteto-skill.git
cd poteto-skill
node scripts/validate.mjs
```

To try a change for real, symlink the repo into an agent's skill directory (`~/.claude/skills/pt`, `~/.config/alma/skills/pt`, or the magpie Library) and run a mode end to end on a throwaway project.

## Guidelines

- **Keep modes checkable.** Each mode needs a rule and a stopping condition the output can settle: `red → green`, `half the lines`, `a number before and after`, `every invariant has evidence`. Do not add modes whose rule is "be careful" or "think deeply".
- **One mode = one discipline.** If a rule only makes sense after another mode ran, put it under 「组合用法」 in `references/modes.md` instead of merging the two modes.
- **`SKILL.md` stays short.** It is loaded into every conversation that invokes the skill. New depth goes to `references/modes.md`; new rules that are cheap to state and expensive to ignore can stay in `SKILL.md`.
- **Keep the frontmatter honest.** `name` must match the directory, `description` must say what each mode does *and* that invocation is manual, `disable-model-invocation: true` stays. Bump `metadata.version` when behaviour changes.
- **Update all four places together** when a mode changes: `SKILL.md`, both READMEs (`README.md`, `README_zh.md`), `references/modes.md`, and `evals/evals.json`.
- **Changelog first for opinions.** Keep a Changelog format; every behaviour change gets an entry under the version you bump in `metadata.version`.
- **No hidden dependencies.** Do not add scripts that need packages. `scripts/validate.mjs` is stdlib-only Node and must stay that way.
- **Do not commit** `.tmp/` or `.alma-snapshots/` (already gitignored).

## Submitting

1. Run `node scripts/validate.mjs` — it must pass (`CI` runs the same check on Node 24).
2. In the PR, show the mode you changed actually behaving differently: the `/pt …` invocation and the report the agent produced.
3. For new modes, include the trigger and task evals you added.

## Licensing

By contributing to this repository, you agree that your contributions will be licensed under the **MIT License**, as specified in [LICENSE](LICENSE).
