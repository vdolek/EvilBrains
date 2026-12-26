# @@NAME@@

<One or two sentences: what the application is for.>

<The stack with major versions, and which file pins each of them.>

## Solution map

<Where the code lives, one sentence per project or directory. Which project runs and what it serves.>

The rules are in `.claude/rules/` and load themselves — always, or when a file in their area is read.
Detail sits next to what it describes: `docs/adr/`, `docs/visual-proof.md`, `deploy/README.md`.

## Project rules

- `/security-review` (`github.md`) also covers <authentication, stored data, uploaded files, an
  external source, …>.
- Real data that must never appear here: <the kinds of data this application holds>.

## Commands

Run everything from `src/`.

- `<command>` — build, warnings as errors
- `<command>` — tests; how to run one of them
- `<command>` — formatting, and its check
- `<command>` — verify the AI instruction length limits
- `<command>` — every check above, in CI order
- `<command>` — run the application, its address and what it needs
- `<command>` — desktop and mobile screenshots for a pull request
