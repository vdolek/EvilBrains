# ADR-0015: Čitelný kód má přednost před obranným a testuje se jen to, co hlídá skutečnou chybu

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Testování a kvalita
- **Důvod:** potvrzený vlastníkem

## Kontext

Kód psaný AI se plnil kontrolami, kterých žádné volání nedosáhlo, a testy vykreslení, které
nezachytily žádnou skutečnou chybu.

## Rozhodnutí

- Nekontroluje se, co vylučují typy. Nález analyzátoru se opraví, nepotlačí.
- Pomocná funkce smí mít jedno místo volání, když pojmenuje krok nebo výsledek.
- Bezpečnostní funkce jsou z oficiálních, široce používaných knihoven.
- Test hlídá vrstvení, bezpečnostní hranici, netriviální logiku, uložená data, nebo opravenou chybu.
  Netestuje markup, texty ani to, co hlídá kompilátor.
- V prohlížeči se testuje jen to, co ukáže až produkční sestavení.

## Zvažované alternativy

- Žádná funkce pro jediné místo volání: platilo v EvilCase a EvilQuizu.
- Podrobné testy vykreslení: jejich údržba stála víc, než kolik chyb našly.

## Důsledky

- Vzácný okrajový případ skončí odmítnutím místo zvláštní větve.
- Část chování záměrně nekryje žádný test.

## Zdroje

- [code.md](../../base/app/.claude/rules/code.md), [tests.md](../../base/app/.claude/rules/tests.md),
  [csharp.md](../../base/dotnet/.claude/rules/csharp.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
