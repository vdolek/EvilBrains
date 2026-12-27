# ADR-0025: Délku instrukcí hlídá volný limit na soubor a otázka při review

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Práce s AI
- **Důvod:** potvrzený vlastníkem

## Kontext

Limity zavedl vlastník v době, kdy AI do instrukcí stále něco přidávala. Dnes je AI mění jen na jeho
žádost ([ADR-0009](0009-instrukce-pro-ai.md)). Celkový limit byl v aplikacích vyčerpaný a každé
delší společné pravidlo shodilo CI.

## Rozhodnutí

- Soubor instrukcí má nejvýš 200 řádků. Celkový limit není.
- Limit je ve všech repozitářích stejný a je součástí základu.
- Review změněné instrukce odpoví i na to, jestli je potřeba.

## Zvažované alternativy

- 80 řádků na soubor a celkový limit podle aplikace: platilo dřív. Schválená pravidla se kvůli němu
  krátila a limit se zvedal o jednotlivé řádky.
- Žádný limit: nezachytil by soubor, který se omylem rozroste.

## Důsledky

- Celkovou délku instrukcí hlídá jen review a vlastník.

## Zdroje

- [instruction-limits.json](../../base/repository/.claude/instruction-limits.json)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
