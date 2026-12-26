# ADR-0019: Návrat ke starší verzi po migraci ani dohled se předem neřeší

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Nasazení a provoz
- **Důvod:** potvrzený vlastníkem

## Kontext

Aplikace se serverem migruje databázi při startu. Návrat ke starší verzi po migraci zaručený není.
Na výpadek ani na chybu v logu nic neupozorní.

## Rozhodnutí

- Návrat ke starší verzi po migraci se řeší, až když nastane.
- Migrace nemusí být slučitelná s předchozí verzí aplikace.
- Dostupnost, chyby v logu ani zálohy nikdo nehlídá a upozornění nechodí. Aplikace neslouží jiným
  uživatelům.

## Zvažované alternativy

- Mazat sloupce a tabulky až ve vydání po tom, které je přestalo používat: pro dnešní provoz zbytečně
  složité.
- Hlídání dostupnosti mimo NAS a upozornění ze Seq: zatím není potřeba.

## Důsledky

- Chybné vydání s migrací může vyžadovat opravu novou verzí, nebo obnovu ze zálohy.
- O výpadku se vlastník dozví, až když aplikaci použije.

## Zdroje

- [ADR-0013](0013-produkce-a-staging.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
