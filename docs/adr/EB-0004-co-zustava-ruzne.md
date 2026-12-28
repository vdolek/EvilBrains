# EB-0004: Technologie frontendu a vzhled zůstávají různé

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Frontend a UI
- **Důvod:** potvrzený vlastníkem

## Kontext

Aplikace mají různý frontend i vzhled a sjednocuje se jen to, co přináší užitek.

## Rozhodnutí

Různé zůstává:

- frontend: Blazor v EvilCase, React v EvilQuizu, Angular v EvilStocku, a s ním způsob generování klienta API;
- barvy, světlý nebo tmavý režim, písmo a breakpoint;
- v EvilCase je desktop primární, denně používané obrazovky jsou plnohodnotné i na mobilu;
- EvilQuiz funguje offline a nemá telemetrii;
- EvilCase má MCP server, historii změn a vlastní analyzátory;
- export dat uživatele nabízí jen EvilCase; v ostatních aplikacích záměrně není.

Styl ikon je společný: plná dlaždice ve vlastní barvě aplikace a bílý obrázek.

## Zvažované alternativy

- Přepsat frontend na jednu technologii: nepřinesl by nic uživateli.

## Důsledky

- Pravidla frontendu a vzhledu jsou v každé aplikaci vlastní.
- Nová aplikace si technologii vybírá a zapíše ji do svého ADR.

## Zdroje

- Rozhodnutí vlastníka z 2026-12-26 a 2026-12-27, mimo repozitář
