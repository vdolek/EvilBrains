# ADR-0012: Aplikace je jeden image, verzi určuje tag vydání a edge se týdně sestavuje znovu

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** CI, verze a závislosti
- **Důvod:** potvrzený vlastníkem

## Kontext

Aplikace běží jako kontejner z veřejného registru a z běžící aplikace má být poznat, co běží.

## Rozhodnutí

- Každý push do `master` publikuje `edge`, vydání `vX.Y.Z` publikuje verzi a `latest`.
- Jiné sestavení než vydání má verzi `<poslední vydání>-edge.<počet commitů>`, místní `0.0.0`.
- `GET /version` vrací verzi, commit, jeho datum a datum sestavení, bez přihlášení. Aplikace verzi
  nenápadně ukazuje a po kliknutí otevře podrobnosti.
- `edge` se v pondělí sestaví bez cache, aby dostal opravy základních image.
- Vydání nečte sdílenou cache, do které může zapsat kterékoli workflow repozitáře.
- Image má prohlášení o původu uložené na GitHubu.

## Zvažované alternativy

- Verze v souboru repozitáře. Odvozeno: každé vydání by bylo commit navíc.
- `/version` jen po přihlášení: vlastník ho chce veřejné.

## Důsledky

- Týdenní sestavení opraví jen staging. Produkce opravy dostane s dalším vydáním.
- Sestavení `edge` potřebuje v historii aspoň jeden tag `v*`.

## Zdroje

- [Docker.yml](../../templates/common/.github/workflows/Docker.yml)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
