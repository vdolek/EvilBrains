# ADR-0013: Aplikace má produkci a staging a nasazuje se sama; schválením produkce je vydání

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Nasazení a provoz
- **Důvod:** potvrzený vlastníkem

## Kontext

Nové funkce se mají zkoušet, aniž by zasáhly data, která se skutečně používají.

## Rozhodnutí

- Produkce je skutečné používání se skutečnými daty, staging je zkoušení na oddělených datech.
- `edge` jde sám do stagingu, vydání do produkce. Další schválení není.
- Vydává vlastník, když chce nasadit do produkce.
- Mimo produkci aplikace s přihlášením ukazuje název prostředí a nesou ho i její logy.
- Nasazení spravuje docker-home; repozitář aplikace ho jen spustí.

## Zvažované alternativy

- Schválení před produkcí: vlastník bere jako schválení samo vydání.
- Čekat, až novou verzi najde nástroj na aktualizace: nasazení se zpožďovalo.

## Důsledky

- Aplikace potřebuje token, který smí spustit workflow v docker-home.
- Chybné vydání se dostane do produkce bez zastávky. Návrat po
  migraci databáze se předem neřeší ([ADR-0019](0019-navrat-verze-a-dohled.md)).
- Zálohy se řeší zvlášť.

## Zdroje

- [docker-home.yml](../../base/app/.github/workflows/docker-home.yml)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
