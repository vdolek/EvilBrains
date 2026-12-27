# ADR-0022: .NET aplikace loguje jeden záznam na požadavek a výsledky, nikdy obsah

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Telemetrie
- **Důvod:** potvrzený vlastníkem

## Kontext

Cesta logů je společná ([ADR-0016](0016-telemetrie-otlp.md)), jejich obsah a názvy se lišily.
EvilCase logoval každé založení, změnu a smazání a databázové dotazy v trasách neměly názvy.

## Rozhodnutí

- Vzorem je EvilStock.
- Trasuje se jen požadavek na API aplikace, běh na pozadí a to, co běží uvnitř nich.
- Požadavek má jeden záznam: trasa, její hodnoty, stav, trvání a uživatel. Když z trasy
  není vidět operace, její cíl nebo uživatel, například u MCP nebo jednorázového odkazu, nese je
  záznam také.
- Business kód loguje jen výsledek, který záznam požadavku neukáže. Založení, změnu ani smazání
  v požadavku neloguje, přihlášení ano, protože jeho požadavek uživatele ještě nezná.
- Krok, který stojí za měření, je vlastní úsek trasy s počty v atributech.
- Úsek databázového dotazu se jmenuje podle operace a první tabulky, například `SELECT Files`, úsek
  odchozího požadavku podle metody, hostitele a cesty.
- Log i trasa včetně atributů s URL nesou identifikátory, nikdy obsah, klíč ani
  osobní údaje kromě ID uživatele a adresy klienta.

## Zvažované alternativy

- Logovat založení, změnu a smazání: platilo v EvilCase. Totéž nese záznam požadavku.
- Trvání ve zprávě logu: nahradily ho úseky trasy.

## Důsledky

- Z logu je vidět kdo, kdy a co volal, ne co změnil. ID nově založené věci v něm být nemusí.
- Veřejný kód, například kód měny, je identifikátor a v logu i v trase být smí.
- Hodnoty parametrů databázového dotazu loguje jen běh při vývoji.
- Citlivou část URL maskuje aplikace, která ji zná.

## Zdroje

- [logging.md](../../base/dotnet/.claude/rules/logging.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
