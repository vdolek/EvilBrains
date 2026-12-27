# ADR-0009: Instrukce pro AI jsou krátká pravidla v repozitáři a mění je jen vlastník

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Práce s AI
- **Důvod:** potvrzený vlastníkem

## Kontext

Instrukce určují chování každé další práce AI v repozitáři a zabírají její kontext.

## Rozhodnutí

- `CLAUDE.md` nese mapu a příkazy, pravidla jsou v `.claude/rules/`. Pravidlo říká, co dělat,
  a končí; žije v jednom souboru.
- `CLAUDE.md` a `.claude/**` se mění jen na výslovnou žádost vlastníka. V aplikacích .NET úpravu bez
  příznaku odmítne hook; EvilQuiz drží jen pravidlo.
- Délku omezuje `.claude/instruction-limits.json` a hlídá CI. Kolik řádků smí mít, říká
  [ADR-0025](0025-delka-instrukci.md).
- Nejasnost je otázka vlastníkovi před prací, které se týká.

## Zvažované alternativy

- AI opraví instrukci, kterou kód vyvrátil: nahradil to zámek.
- Hook i v EvilQuizu: potřeboval by PowerShell, který aplikace jinak nemá.

## Důsledky

- Rozpor mezi kódem a instrukcí trvá, dokud vlastník neodpoví.
- Hook nezachytí zápis přes shell; ten drží jen pravidlo.

## Zdroje

- [instructions.md](../../base/repository/.claude/rules/instructions.md),
  [Deny-MetaEdit.ps1](../../base/dotnet/.claude/hooks/Deny-MetaEdit.ps1)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
