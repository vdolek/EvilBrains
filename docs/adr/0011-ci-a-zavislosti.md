# ADR-0011: CI má nejmenší oprávnění a akce připnuté na commit, závislosti hlídá Dependabot

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** CI, verze a závislosti
- **Důvod:** potvrzený vlastníkem

## Kontext

Workflow mají přístup k tokenům a publikují image. Aktualizace chodily po jedné a navzájem se
rozbíjely.

## Rozhodnutí

- CI běží na každém pull requestu a volá ho i publikace image.
- Workflow má jen oprávnění, která potřebuje, a token po checkoutu nezůstává.
- Každá akce je připnutá na commit, s verzí v komentáři.
- Dependabot běží v pondělí v 6:00, novou verzi nabídne po sedmi dnech. Drobné a opravné verze jdou
  jedním pull requestem za ekosystém, velké zvlášť. Hlídá i základní image.
- Aktualizace slučuje vlastník.
- AI smí sama přidat závislost, která je udržovaná a široce používaná.

## Zvažované alternativy

- Akce připnuté na značku verze: platilo v EvilQuizu. Odvozeno: značku může její autor přesunout.
- Pull request za každou aktualizaci: měnily stejný zámkový soubor a rozbíjely se navzájem.
- Automatické sloučení po zelené CI: odloženo 2026-12-14.
- Rozhodnutí vlastníka o každé závislosti: platilo dřív.

## Důsledky

- Verze akcí se v repozitářích na čas liší; kontrola shody je proto neporovnává.
- Čerstvá oprava, která není bezpečnostní, přijde až za týden.

## Zdroje

- [Předlohy CI pro .NET](../../templates/dotnet/.github/) a
  [pro frontend](../../templates/frontend/.github/)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
