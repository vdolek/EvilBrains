# EB-0005: Společná ADR se kopírují a slučují automaticky

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-28
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** potvrzený vlastníkem

## Kontext

Společná ADR mají originál v `docs/adr/shared/` tohoto repozitáře a kopie v EvilCase, EvilQuiz,
EvilStock a docker-home. Vlastník změnu schvaluje jednou, tady. Schvalovat totéž v každém repozitáři
nic nepřidává.

## Rozhodnutí

- [Workflow](../../.github/workflows/adr-sync.yml) běží po změně `docs/adr/shared/` na `master`,
  jednou týdně a ručně. Zapíná ho proměnná `ADR_SYNC_ENABLED`.
- Cíle jsou repozitáře s `requiredCheck` v [manifest.json](../../manifest.json).
- Cílový repozitář dostane ADR podle štítků ve svém `docs/adr/tags.json`. Celá jeho složka
  `docs/adr/shared/` patří synchronizaci.
- Rozdíl přijde jako pull request z větve `adr-sync`, který založí vlastní GitHub App.
- Větev `adr-sync` s commitem, který nevytvořila App, se nepřepisuje ani nezavírá její pull request,
  i když žádný otevřený nemá. Commit App se pozná podle ověřeného podpisu GitHubu a autora, ne podle
  textu commitu.
- Poslední commit, který už nese očekávaný obsah nad aktuálním `master`, se použije znovu.
- Pull request se sloučí squashem, jen když:
  - jeho autorem je ta App a poslední commit je ten, který běh vytvořil nebo převzal;
  - mění jen `docs/adr/shared/`;
  - obsah odpovídá tomu, co vychází z `master` tohoto repozitáře;
  - povinná kontrola na tom commitu uspěla;
  - žádný člověk k němu nenapsal komentář ani recenzi jinou než schválení (zrušená se nepočítá).
- Jinak čeká na vlastníka a běh skončí chybou.
- App má v Rulesetu `master` cílového repozitáře bypass *For pull requests only*. `CODEOWNERS` se
  nemění.
- App má Contents a Pull requests k zápisu a Checks ke čtení. Její klíč je v prostředí `adr-sync`, které smí použít jen
  `master`.

## Zvažované alternativy

- Pull request ke každé kopii schvaluje vlastník: stejný text by schvaloval vícekrát.
- Vyjmout složku z `CODEOWNERS`: Ruleset dál žádá jedno schválení.
- App z docker-home: má i oprávnění Workflows.
- Název větve, štítek nebo text pull requestu jako důkaz původu: může je napsat kdokoli s právem
  zápisu.

## Důsledky

- Kdo získá klíč App, může do `master` cílových repozitářů sloučit cokoli kromě změn workflow, tedy
  i změnu, která se nasadí na NAS. Klíč se ruší v nastavení App.
- Bypass neumí omezit složku a platí i pro povinné kontroly. Obojí hlídá jen workflow.
- Aplikace na pull requestu synchronizace přeskočí sestavení a testy a po sloučení nesestaví `edge`
  ([SHR-0007](shared/SHR-0007-ci-a-zavislosti.md), [SHR-0008](shared/SHR-0008-image-verze-a-vydani.md)).
- Čekání na kontroly stojí placené minuty.
- Ruční úprava kopie vydrží nejvýš do dalšího běhu.

## Zdroje

- [adr-sync.yml](../../.github/workflows/adr-sync.yml),
  [scripts/adr-sync.mjs](../../scripts/adr-sync.mjs), [scripts/adr.mjs](../../scripts/adr.mjs),
  [zapnutí](../synchronizace-adr.md)
- Rozhodnutí vlastníka z 2026-12-28, mimo repozitář
