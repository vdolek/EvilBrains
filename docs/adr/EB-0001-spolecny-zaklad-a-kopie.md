# EB-0001: Společný základ je vzor a každý repozitář má vlastní kopii

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** potvrzený vlastníkem

## Kontext

EvilCase, EvilQuiz a EvilStock vznikaly postupně jedna z druhé. Některá pravidla se cestou ztratila,
jiná se zlepšila jen v novější aplikaci. Totéž pravidlo mělo tři znění.

## Rozhodnutí

- Co má být ve všech repozitářích stejné, má vzor v tomto soukromém repozitáři.
- Repozitář aplikace drží vlastní kopii a funguje bez něj.
- Změna jde nejdřív do vzoru. Po schválení ji repozitář převezme pull requestem.
- Co má aplikace navíc jen pro sebe, zůstává v ní.
- docker-home bere jen pravidla psaní, práci s pull requesty, ADR, štítky a předávání obecných změn.
- Shodu souborů z `base/` ověřuje `scripts/sync.mjs`; povolené odchylky drží `manifest.json`.

## Zvažované alternativy

- Odkaz místo kopie: AI v repozitáři aplikace potřebuje pravidla přímo v něm a veřejný repozitář
  nemůže volat workflow ze soukromého.
- Bez vzoru: repozitáře by se dál rozcházely.

## Důsledky

- Jedna společná změna je pull request v každém repozitáři.
- Kopie souborů z `base/` se mohou mezi převzetími rozejít; najde to jen spuštěná kontrola.

## Zdroje

- [manifest.json](../../manifest.json), [scripts/sync.mjs](../../scripts/sync.mjs),
  [zmena-zakladu.md](../zmena-zakladu.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
