# ADR-0021: Podporují se poslední verze Chrome, Edge a Safari, přístupnost se neřeší

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Frontend a UI
- **Důvod:** potvrzený vlastníkem

## Kontext

ADR-0018 požadovalo základ přístupnosti. Vlastník toto rozhodnutí vzal zpět, když viděl návrhy
úprav, které z něj vyšly.

## Rozhodnutí

- Podporují se poslední verze Chrome, Edge a Safari, i na iPhonu.
- Testy v prohlížeči běží jen v Chromiu.
- Aplikace nemusí splňovat žádnou přístupnost. Nenavrhují se kvůli ní úpravy a review ji nehlásí.
- Výkon se v CI neměří.

## Zvažované alternativy

- Základ přístupnosti (klávesnice, popisky, kontrast): platil podle
  [ADR-0018](0018-prohlizece-a-pristupnost.md). Aplikace nejsou určené lidem, kteří ho potřebují.

## Důsledky

- Chybu, která nastane jen v Safari, testy nezachytí.
- Firefox může fungovat, ale nikdo to neověřuje.
- Klávesové zkratky a popisky, které aplikace už mají, zůstávají.

## Zdroje

- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
