# Changelog

All notable changes to this project are documented here, following [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-30

### Added
- `SKILL.md` — the seven-mode command set (`bug`, `del`, `fast`, `check`, `inv`, `mut`, `research`), manual invocation only via `disable-model-invocation: true`, with a no-argument mode listing.
- `references/modes.md` — per-mode depth: when to reach for it, done criteria, how the mode usually fails, report shape, and mode combinations.
- `README.md` / `README_zh.md` — bilingual documentation: mode table, install, usage, design principles, compatibility.
- `evals/evals.json` — trigger and task evaluation cases for all seven modes.
- `scripts/validate.mjs` + `.github/workflows/validate.yml` — dependency-free repo self-check (frontmatter, mode parity across docs, relative links, changelog coverage, LF endings).
- `CONTRIBUTING.md`, `CHANGELOG.md`, `LICENSE` (MIT), `.gitattributes`, `.gitignore`, issue template, and weekly GitHub Actions updates.
