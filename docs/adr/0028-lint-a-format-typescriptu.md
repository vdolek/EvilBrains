# ADR-0028: Vlastní TypeScript kontroluje ESLint a Prettier, i v CI

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Testování a kvalita
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilQuiz a EvilStock kontrolu měly. V EvilCase 37 vlastních souborů TypeScriptu hlídal jen
překladač, protože frontend je v Blazoru a skripty vznikaly postupně.

## Rozhodnutí

- Každý vlastní soubor TypeScriptu projde ESLintem s přísnými pravidly podle typů, bez varování,
  a Prettierem. Generovaný kód a knihovny se nekontrolují.
- Konfigurace je `eslint.config.ts` a `.prettierrc.json` v projektu frontendu; řádek má nejvýš 120
  znaků, řetězce jsou v jednoduchých uvozovkách.
- CI kontrolu spouští před sestavením, v .NET aplikaci krokem `dotnet r app-verify`.
- Nález se opraví v kódu, pravidlo se kvůli němu nevypíná.

## Zvažované alternativy

- Jen překladač: platilo v EvilCase. Nenajde nečekaný příslib, zbytečnou podmínku ani rozdílný
  formát.
- Jeden nástroj místo dvou. Odvozeno: dvě aplikace už ESLint a Prettier používají.

## Důsledky

- Kontrola podle typů potřebuje verzi TypeScriptu, kterou podporuje typescript-eslint, proto nejde
  o verzi vždy nejnovější.

## Zdroje

- [frontend.md](../../base/app/.claude/rules/frontend.md),
  [CI.yml](../../templates/dotnet/.github/workflows/CI.yml)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
