# ADR-0026: S enumerací se vždy pracuje jako s textem

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Data
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilCase vyžadoval u hodnot enumerace výslovné číslo, EvilStock ne. Obě aplikace přitom ukládají
enumeraci jako typ PostgreSQL a v API ji posílají jménem, takže číslo nikde nerozhoduje.

## Rozhodnutí

- V databázi je enumerace typ `enum` PostgreSQL, v API jméno hodnoty.
- API čte enumeraci standardní cestou frameworku: `JsonStringEnumConverter` bez čísel v JSON
  a výchozí vazbou v adrese. Vlastní převodník ani vazba se nepíše.
- Číselná hodnota enumerace se neukládá ani neposílá, neindexuje se jí a neodvozuje se z ní klíč.
  Pořadí deklarace smí určit jen to, jak se hodnoty řadí.
- Výslovná čísla se nevyžadují, pravidlo RCS1161 je vypnuté.

## Zvažované alternativy

- Výslovná čísla všude: chrání uložená čísla před přeskládáním hodnot. Žádná se neukládají.
- Vlastní převodník a vazba, které berou jen přesné jméno jedné hodnoty: vlastník je odmítl, jde
  o běžnou věc, na kterou stačí framework.

## Důsledky

- Přejmenování hodnoty mění uložená data i API; potřebuje migraci a úpravu klienta.
- API přijme jméno i s jinou velikostí písmen a seznam jmen oddělených čárkou, který se spojí v jinou
  hodnotu. V adrese přijme i číslo existující hodnoty.

## Zdroje

- [csharp.md](../../base/dotnet/.claude/rules/csharp.md),
  [.editorconfig](../../base/dotnet/src/.editorconfig)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
