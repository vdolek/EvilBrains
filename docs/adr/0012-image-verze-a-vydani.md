# ADR-0012: Aplikace je jeden image, verzi určuje tag vydání a edge se týdně sestavuje znovu

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** CI, verze a závislosti
- **Důvod:** potvrzený vlastníkem

## Kontext

Aplikace běží jako kontejner z veřejného registru a z běžící aplikace má být poznat, co běží.

## Rozhodnutí

- Každý push do `master` publikuje `edge`, vydání `vX.Y.Z` publikuje verzi a `latest`.
- Jiné sestavení než vydání má verzi `<poslední vydání>-edge.<počet commitů>`, lokální `0.0.0`.
- `GET /version` vrací verzi, commit, jeho datum a datum sestavení, bez přihlášení. Aplikace verzi
  nenápadně ukazuje a po kliknutí otevře podrobnosti.
- `edge` se v pondělí sestaví bez cache, aby dostal opravy základních image. Dělá to vlastní
  workflow `weekly-edge.yml`, které volá `Docker.yml`.
- Sestavení z jedné větve čekají ve frontě, takže se žádné neztratí a starší commit nepřepíše
  novější `edge`.
- Vydání nečte sdílenou cache, do které může zapsat kterékoli workflow repozitáře.
- Image má attestation, potvrzení o původu uložené na GitHubu. Česky se nepřekládá.

## Zvažované alternativy

- Týdenní plán přímo v `Docker.yml`: GitHub vypne workflow s plánem po 60 dnech bez aktivity
  v repozitáři; s ním by přestala vycházet i vydání.
- Verze v souboru repozitáře. Odvozeno: každé vydání by bylo commit navíc.
- `/version` jen po přihlášení: vlastník ho chce veřejné.

## Důsledky

- Týdenní sestavení opraví jen staging. Produkce opravy dostane s dalším vydáním.
  Když na stagingu běží vydání ze stejného commitu, týdenní `edge` ho nenahradí.
- Po 60 dnech bez aktivity se týdenní sestavení zastaví, dokud ho někdo znovu nezapne.
- Sestavení `edge` potřebuje v historii aspoň jeden tag `v*`.

## Zdroje

- [Docker.yml](../../templates/common/.github/workflows/Docker.yml) a
  [weekly-edge.yml](../../base/app/.github/workflows/weekly-edge.yml)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
