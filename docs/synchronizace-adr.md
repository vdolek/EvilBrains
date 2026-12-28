# Synchronizace společných ADR

Rozhodnutí je v [EB-0005](adr/EB-0005-synchronizace-spolecnych-adr.md). Nastavení dělá vlastník.
Cílové repozitáře jsou ty, které mají v [manifest.json](../manifest.json) `requiredCheck`.

## Příkazy

```
node scripts/adr.mjs index                po změně společného ADR obnoví rejstřík
node scripts/adr.mjs lint                 zkontroluje společná ADR
node scripts/adr.mjs check <adresář>      vypíše rozdíly klonu
node scripts/adr.mjs write <adresář>      přepíše docs/adr/shared/ v klonu
```

## Zapnutí

1. **GitHub App:** *Settings* účtu → *Developer settings* → *GitHub Apps* → *New GitHub App*.
   - Název, který neprozrazuje žádný repozitář; je vidět ve veřejných pull requestech, například
     `vdolek-adr-sync`.
   - *Homepage URL* libovolná, *Webhook → Active* vypnuto.
   - *Repository permissions*: **Contents: Read and write**, **Pull requests: Read and write**,
     **Checks: Read-only**. Nic dalšího, zejména ne Workflows.
   - *Where can this GitHub App be installed?* **Only on this account**.
2. V App zapsat **Client ID** a *Generate a private key*.
3. *Install App* → *Only select repositories* → cílové repozitáře.
4. **Prostředí:** v EvilBrains *Settings → Environments → New environment* `adr-sync`.
   - *Deployment branches and tags* → *Selected branches and tags* → jen `master`.
   - *Environment secrets*: `ADR_SYNC_APP_PRIVATE_KEY` = celý obsah staženého `.pem`. Soubor pak
     smazat.
   - *Environment variables*: `ADR_SYNC_APP_CLIENT_ID` = Client ID.
5. **Bypass:** v každém cílovém repozitáři *Settings → Rules → Rulesets → master → Bypass list →
   Add bypass* → App → režim **For pull requests only**.
6. V každém cílovém repozitáři musí být na `master` `docs/adr/tags.json`. Bez něj se přeskočí.
7. **Zapnutí:** v EvilBrains *Settings → Secrets and variables → Actions → Variables → New
   repository variable* `ADR_SYNC_ENABLED` = `true`.
8. *Actions → ADR sync → Run workflow* a zkontrolovat výpis.

Když běh hlásí, že větev `adr-sync` čeká na vlastníka, převezme nebo zahodí její commity a větev
smaže.

Vypnutí: proměnnou smazat. Při úniku klíče ho v nastavení App zrušit.
