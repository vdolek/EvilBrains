# ADR-0003: Kód se mezi aplikacemi nesdílí

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Architektura
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilCase a EvilStock stojí na .NET a řeší některé věci stejně, například přihlášení a telemetrii.

## Rozhodnutí

- Aplikace nemají společnou knihovnu ani balíček. Sjednocuje se jen chování a pravidla.

## Zvažované alternativy

- Společné balíčky .NET: vlastník je odmítl. Odvozeno: změna balíčku by svázala vydávání aplikací
  a balíček by potřeboval vlastní verze a publikaci.

## Důsledky

- Oprava společného chování se dělá v každé aplikaci zvlášť.
- Každá aplikace může řešení změnit bez ohledu na ostatní.

## Zdroje

- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
