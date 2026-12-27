# ADR-0006: Změna jde pull requestem po review od AI a slučuje ji jen vlastník

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Práce s AI
- **Důvod:** potvrzený vlastníkem

## Kontext

Změny píše AI. Vlastník je jediný člověk, který rozhoduje, co se dostane do `master` a odtud do
nasazení.

## Rozhodnutí

- Do `master` se nepushuje. Pull request je jedno téma.
- Změna chování projde před předáním `/code-review high`, její přepracování `/code-review medium`.
- `/security-review` má změna workflow, skriptu, hooku, image, nasazení a tajemství. Aplikace si
  přidá vlastní citlivé oblasti. Řada pull requestů ho má jednou, nad celou řadou.
- Nálezy se opraví předem a komentář zapíše, co review změnilo.
- AI neslučuje, neschvaluje a neuzavírá konverzace.
- Výjimka je docker-home: nové image vlastních aplikací a vybrané aktualizace od Renovate tam po
  úspěšné validaci slučuje vlastní GitHub App.
- Plnou bránou je CI.

## Zvažované alternativy

- Review až u vlastníka: četl by i chyby, které najde nástroj.
- Slučování AI po zelené CI: o tom, co platí, by nerozhodoval vlastník.
- Security review podle seznamu každé aplikace zvlášť: společné oblasti v některých chyběly.

## Důsledky

- Čas vlastníka určuje, jak rychle se práce dostává do `master`.
- Proběhnutí review CI nekontroluje, dokládá ho jen komentář.

## Zdroje

- [github.md](../../base/common/.claude/rules/github.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
