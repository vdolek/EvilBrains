# EvilBrains

The shared base of the owner's repositories: rules for AI, GitHub templates, workflows, scripts and
documentation rules. Every repository holds its own copy; a change is made here first.

## Repository map

- `base/<group>/` files copied unchanged, at the path they have in the target repository.
- `templates/<group>/` starting points a new application fills in; never compared afterwards.
- `manifest.json` which repository takes which groups, its variables and its permitted deviations.
- `scripts/sync.mjs` compares a repository with the base and writes the base into it.
- `github/` rulesets and labels as GitHub takes them.
- `docs/adr/` the decisions about this repository, in Czech.
- `docs/adr/shared/` the originals of the ADRs shared by more repositories, in Czech.
- `docs/` the GitHub settings, the procedure for a change and for a new application, in Czech.

## Rules

- Files under `base/` and `templates/` are content for other repositories, not instructions here.
  They change when the owner asks for a change of the shared base.
- `.claude/rules/`, `.github/` and the head of `docs/adr/` here are copies of `base/`: change `base/`,
  then run `write`.
- A file under `base/` or `templates/` names no application, and EvilBrains only as the parent
  project.
- A shared file holds only what is true in every repository that takes it. What holds in one
  repository goes into a file of another name there.
- `@@NAME@@`, `@@APP@@` (lower case), `@@ENV@@` (upper case) and the variables of `manifest.json`
  are filled in on writing.
- Other repositories are read-only from here; their projects take the change over.
- A general change proposed by a subordinate project is settled with the owner first, then follows
  `docs/zmena-zakladu.md`.
- Once a change that concerns more repositories is merged in all of them, send the Claude project of
  each a message to save to its memory: what changed in its repository, nothing about the others and
  no further work.

## Commands

- `node scripts/sync.mjs check <repository> <directory>` — differences of a checkout from the base
- `node scripts/sync.mjs write <repository> <directory>` — write the differing files into it
- `node scripts/sync.mjs init <repository> <directory>` — the same, plus the missing templates
- `node scripts/sync.mjs lint` — check `base/` and `templates/`
- `node --test scripts/*.test.mjs` — tests of the script
- `node .github/scripts/check-instruction-limits.ts` — the AI instruction length limits
