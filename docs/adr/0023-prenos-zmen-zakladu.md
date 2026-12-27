# ADR-0023: Změnu základu přenáší do repozitářů workflow pull requestem

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** CI, verze a závislosti
- **Důvod:** potvrzený vlastníkem

## Kontext

Jedna společná změna znamená pull request v každém repozitáři ([ADR-0001](0001-spolecny-zaklad-a-kopie.md)).
Ručně je zakládala AI a kopie se mezi převzetími mohly rozejít.

## Rozhodnutí

- Po sloučení změny v `base/` nebo `manifest.json`, každé pondělí a na ruční spuštění porovná
  workflow všechny repozitáře se základem. Kde se liší, založí pull request z větve
  `claude/shared-files`, nebo aktualizuje otevřený.
- Pull request slučuje vlastník. Obsah prošel review tady, v cílovém repozitáři se znovu nedělá.
- Kopie, která odpovídá některé starší verzi základu, se přepíše. Kopie, která neodpovídá žádné, nese
  vlastní změnu a zůstane. Stejně tak větev, do které přispěl někdo jiný. Obojí vypíše issue tady.
- Texty pull requestu nejmenují tento repozitář ani jinou aplikaci. Název změny, který jinou aplikaci
  jmenuje, nahradí obecný.
- Do repozitářů zapisuje vlastní GitHub App bez výjimky z pravidel větve. Její klíč je v prostředí,
  které pustí jen `master`.

## Zvažované alternativy

- `GITHUB_TOKEN`: do jiného repozitáře nezapíše.
- Osobní token: platí za celý účet člověka nebo bota, vyprší a jeho pull request by nesl jméno účtu.
- GitHub App, kterou docker-home slučuje nové image: má výjimku z pravidel větve.
- Slučovat bez vlastníka: změna pravidel a workflow by se do aplikací dostala bez schválení.
- Pravidelná kontrola od AI: stojí tokeny a převzetí by dál dělala ručně.

## Důsledky

- App smí měnit obsah i workflow všech repozitářů, kde je nainstalovaná; do `master` ji nepustí
  pravidla větve.
- O vlastní změně v aplikaci se rozhoduje ručně: převzít do základu, zrušit, nebo povolit v
  `manifest.json`.
- Předlohy, povolené odchylky a smazání souboru workflow nepřenáší. Limit délky instrukcí zvedne jen
  o nový soubor pravidel; delší pravidlo může v aplikaci limit překročit.

## Zdroje

- [propagate.yml](../../.github/workflows/propagate.yml), [propagate.mjs](../../scripts/propagate.mjs),
  [zmena-zakladu.md](../zmena-zakladu.md)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
