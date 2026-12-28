# ADR-0007: Větší změna má schválený plán a kresbu, jde řadou pull requestů a opravy patří do původních commitů

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Práce s AI
- **Důvod:** potvrzený vlastníkem

## Kontext

Vlastník čte pull request commit po commitu a zpráva commitu v `master` se skládá ze zpráv commitů
pull requestu.

## Rozhodnutí

- Větší změna začíná plánem se všemi otázkami najednou; implementace začne po jeho schválení.
- Plán a implementaci dělají různé modely.
- Nová nebo změněná obrazovka se nejdřív nakreslí na plátně mimo repozitář, v desktopové i mobilní
  velikosti, a staví se po schválení.
- Práce nad jedno téma, nebo větší, než jde naráz zkontrolovat, končí vždy řadou pull requestů: každý
  stojí nad větví předchozího a vlastník je dostane společně v pořadí slučování.
- Oprava z review se složí do commitu, který opravuje, a větve nad ní se přeskládají. Vlastní commit
  má jen oprava, která stojí sama.

## Zvažované alternativy

- Opravné commity navrch a slučování do větví výš: platilo v EvilStocku. Opravný commit zakrývá, co
  změna je, a dostal by se do zprávy v `master`.
- Jeden velký pull request. Odvozeno: nejde přečíst po částech ani sloučit jen hotový díl.
- Kresba až v kódu. Odvozeno: změnit kresbu je levnější než hotovou obrazovku.

## Důsledky

- Větev pull requestu mění historii a pushuje se s `--force-with-lease`.
- Oprava dole v řadě znamená přeskládat všechny větve nad ní.
- Kdy je změna větší, je na úsudku AI.

## Zdroje

- [workflow.md](../../base/repository/.claude/rules/workflow.md),
  [screens.md](../../base/app/.claude/rules/screens.md),
  [github.md](../../base/common/.claude/rules/github.md)
- Rozhodnutí vlastníka z 2026-12-26 a 2026-12-27, mimo repozitář
