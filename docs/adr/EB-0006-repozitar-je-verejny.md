# EB-0006: Tento repozitář je veřejný ke čtení, bez licence k užití

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-29
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** potvrzený vlastníkem

## Kontext

Repozitář byl soukromý, důvod zapsaný nebyl. Soukromý repozitář čerpá placené minuty GitHub Actions
a vlastníkovi došly.

## Rozhodnutí

- Repozitář je veřejný. Platí pro něj stejná licence a stejný zákaz tajemství a skutečných dat jako
  pro aplikace ([SHR-0010](shared/SHR-0010-verejne-repozitare-bez-licence.md)).
- Podrobnosti o nasazení a domácí síti sem nepatří. docker-home zůstává soukromý.

## Zvažované alternativy

- Soukromý repozitář: platil dřív. Neobsahuje nic tajného a jeho běhy se platí.

## Důsledky

- Standardní běhy GitHub Actions tohoto repozitáře jsou zdarma. Minuty docker-home se platí dál.
- Veřejná je i historie, pull requesty a logy workflow.
- Log synchronizace ADR ukazuje i stav docker-home: číslo pull requestu, výsledek povinné kontroly
  a chybu GitHub API. Obsah docker-home v něm není.
- Je vidět, že aplikace mají společný základ a že docker-home nasazuje na NAS.
- Klíče GitHub App jsou v prostředích omezených na `master`; workflow z forku se k nim nedostane.

## Zdroje

- [LICENSE.txt](../../LICENSE.txt), [nastaveni-githubu.md](../nastaveni-githubu.md)
- Rozhodnutí vlastníka z 2026-12-29, mimo repozitář
