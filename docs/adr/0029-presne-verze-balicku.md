# ADR-0029: Balíčky npm mají přesné verze a aplikace stejný Node.js i pnpm

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** CI, verze a závislosti
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilCase zapisoval přesné verze, EvilStock a EvilQuiz rozsahy se zámkem. Požadovaná verze Node.js
i pnpm se mezi aplikacemi lišila.

## Rozhodnutí

- `package.json` jmenuje přesnou verzi každého balíčku. `savePrefix: ''` v `pnpm-workspace.yaml`
  zajistí, že ji tak zapíše i `pnpm add`.
- `engines` žádá Node.js `>=26`, `.node-version` je `26` a `packageManager` je všude stejná verze pnpm.
- Verze posouvá Dependabot.

## Zvažované alternativy

- Rozsah v `package.json` a přesná verze jen v `pnpm-lock.yaml`: platilo ve dvou aplikacích.
  Odvozeno: `package.json` pak neříká, co se používá.

## Důsledky

- Každá aktualizace mění i `package.json`.
- Mezi pull requesty Dependabotu se verze pnpm může v aplikacích na čas rozejít.

## Zdroje

- [frontend.md](../../base/app/.claude/rules/frontend.md)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
