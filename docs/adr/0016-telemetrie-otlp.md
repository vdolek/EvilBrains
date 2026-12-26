# ADR-0016: Aplikace se serverem posílá logy a trasy přes OTLP

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Telemetrie
- **Důvod:** odvozený

## Kontext

EvilCase používal jinou knihovnu na logy než EvilStock.

## Rozhodnutí

- Logy a trasy serveru jdou přes OpenTelemetry a OTLP, když je nastavený příjemce. Jinak jen na
  konzoli.
- Logy z prohlížeče se na server neposílají.
- Aplikace bez serveru telemetrii nemá.

## Zvažované alternativy

- Serilog a sběr logů z prohlížeče: platilo v EvilCase do 2026-12-25.

## Důsledky

- Příjemce logů jde vyměnit nastavením, bez změny kódu.
- Chyba v prohlížeči se na serveru neobjeví.

## Zdroje

- Rozhodnutí vlastníka z 2026-12-25, mimo repozitář
