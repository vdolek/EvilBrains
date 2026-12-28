# Nasazení

Aplikace běží jako jeden kontejnerový image publikovaný do `ghcr.io/vdolek/@@APP@@`.
<Kde je stav aplikace a co se ztratí s kontejnerem.>

## Image

Sestavuje se z `Dockerfile` v kořeni repozitáře. <Fáze sestavení, neprivilegovaný uživatel, port
a kontrola stavu.>

## Tagy v registru

`.github/workflows/Docker.yml` nejdřív spustí `CI.yml`, takže z commitu, který neprojde, se nic
nepublikuje.

| Spouštěč | Tagy |
| --- | --- |
| Push do `master`, který mění i něco mimo `docs/adr/` | `edge`, `master-<sha>` |
| Týdně, v pondělí 03:17 UTC, z `master` bez cache sestavení | `edge` |
| Publikovaný release `v1.2.3` | `1.2.3`, `1.2`, `1`, `latest` |
| Publikovaný prerelease | jen verze, nikdy `latest` |
| Ruční spuštění z jiné větve | název větve |

Týdenní sestavení přináší bezpečnostní aktualizace základních image jen do `edge`; `latest` je
dostane s dalším release.

Release má verzi svého tagu, jiné publikované sestavení `<poslední release>-edge.<počet commitů od
něj>` a lokální sestavení `0.0.0`. `GET /version` vrací verzi, commit, jeho datum a datum sestavení,
bez přihlášení.

Po publikaci spustí `.github/workflows/docker-home.yml` nasazení: `edge` do stagingu, release do
produkce. Potřebuje tajemství `DOCKER_HOME_TOKEN`
v prostředí `docker-home`, které smí použít jen `master`; bez něj workflow selže a image zůstane
nenasazený.

Původ image ověří `gh attestation verify oci://ghcr.io/vdolek/@@APP@@ --repo vdolek/@@NAME@@`.

## Konfigurace

<Každá proměnná prostředí: výchozí hodnota, zda je to tajemství a co mění.>

## Výměna klíčů a tokenů

Klíč se mění při podezření na únik nebo při vypršení.

| Klíč | Postup | Co se výměnou rozbije |
| --- | --- | --- |
| `DOCKER_HOME_TOKEN` | Nový fine-grained token do tajemství prostředí `docker-home`, starý zrušit | Bez platného tokenu se nic nenasadí |
| <proměnná> | <postup> | <dopad> |

## Reverzní proxy

<Co aplikace od proxy čeká a kterým adresám věří. TLS končí na proxy.>

<V aplikaci se serverem dál oddíly „Odchozí spojení“, „Sondy“, „Více instancí“ a „Telemetrie“.>

## Stack Compose

`docker-compose.yml` spouští aplikaci; proměnné drží `.env` vedle něj (je v `.gitignore`, klíče
popisuje `.env.example`).

```
cp .env.example .env
docker compose up -d
```
