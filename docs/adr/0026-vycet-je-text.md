# ADR-0026: S výčtem se vždy pracuje jako s textem

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Data
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilCase vyžadoval u hodnot výčtu výslovné číslo, EvilStock ne. Obě aplikace přitom ukládají výčet
jako typ PostgreSQL a v API ho posílají jménem, takže číslo nikde nerozhoduje.

## Rozhodnutí

- V databázi je výčet typ `enum` PostgreSQL, v API jméno hodnoty. Číslo API odmítne.
- Číselná hodnota výčtu se neukládá ani neposílá, neindexuje se jí a neodvozuje se z ní klíč. Pořadí
  deklarace smí určit jen to, jak se hodnoty řadí.
- Výslovná čísla se nevyžadují, pravidlo RCS1161 je vypnuté.

## Zvažované alternativy

- Výslovná čísla všude: chrání uložená čísla před přeskládáním hodnot. Žádná se neukládají.

## Důsledky

- Přejmenování hodnoty mění uložená data i API; potřebuje migraci a úpravu klienta.

## Zdroje

- [csharp.md](../../base/dotnet/.claude/rules/csharp.md),
  [.editorconfig](../../base/dotnet/src/.editorconfig)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
