# Nastavení repozitáře na GitHubu

Kontrolní seznam pro každý repozitář. Nastavení mění vlastník.

## General

- Výchozí větev `master`.
- Jen **Allow squash merging**, výchozí zpráva **Pull request title and commit details**
  (`PR_TITLE`, `COMMIT_MESSAGES`): do historie se nedostane český popis pull requestu.
- **Automatically delete head branches** zapnuto.
- Issues zapnuté, Wiki a Projects vypnuté.

## Rules → Rulesets

*New ruleset → Import a ruleset*:

- [master.json](../github/rulesets/master.json): jen squash, schválení vlastníkem kódu, uzavřené
  konverzace, úspěšná kontrola `Lint, Build and Test`, větev nejde smazat ani přepsat. Kontrola se
  jmenuje podle úlohy v `CI.yml`; docker-home má `validate`.
- [docs-images.json](../github/rulesets/docs-images.json): větev se snímky nejde smazat ani přepsat.
  Jen u aplikací.

Vlastní pull request vlastník schválit nemůže, proto ho zakládá jiný účet.

## Actions → General

- *Workflow permissions*: **Read repository contents and packages permissions**.
- **Allow GitHub Actions to create and approve pull requests** vypnuto.

## Advanced Security

Podle [ADR-0017](adr/0017-zranitelnosti-a-klice.md). Všechny repozitáře:

- **Dependabot alerts**, **Malware alerts**, **Dependabot security updates** a **Grouped security
  updates** zapnuté; docker-home jen upozornění.

Navíc veřejné repozitáře:

- **Private vulnerability reporting** zapnuté.
- **Secret Protection** a **Push protection** zapnuté.
- **CodeQL analysis** → *Set up* → *Default*, všechny jazyky.

## Štítky

[labels.json](../github/labels.json) drží štítky stavu pull requestů a issues. Založí je:

```
jq -c '.[]' github/labels.json | while read -r label; do
  gh api --method POST repos/vdolek/<repozitář>/labels --input - <<< "$label"
done
```

## Tajemství a přístupy

- `DOCKER_HOME_TOKEN` u aplikací: fine-grained token jen pro docker-home, oprávnění
  *Actions: Read and write*.
- Účet EvilBrainsBot má do repozitáře zápis.
- Balíček image je veřejný, když je veřejný repozitář.

## Přenos základu

GitHub App, pod kterou `propagate.yml` zakládá pull requesty ([ADR-0023](adr/0023-prenos-zmen-zakladu.md)).
Nastaví se jednou, tajemství jen v EvilBrains:

1. *Settings účtu → Developer settings → GitHub Apps → New GitHub App*. Název se ukazuje jako autor
   pull requestů ve veřejných repozitářích, proto nejmenuje EvilBrains. *Webhook* vypnutý, *Where can
   this GitHub App be installed* **Only on this account**.
2. *Repository permissions*: **Contents**, **Pull requests** a **Workflows** na *Read and write*,
   nic dalšího.
3. *Install App → Only select repositories*: všechny repozitáře z `manifest.json` kromě EvilBrains.
   Nová aplikace se sem přidá. App nepatří do *Bypass list* žádného rulesetu.
4. V EvilBrains *Settings → Environments* prostředí `propagate`, *Selected branches and tags* jen
   `master`. V App *Generate a private key* a celý obsah souboru `.pem` uložit do prostředí jako
   secret `SYNC_APP_PRIVATE_KEY`; soubor potom smazat.
5. V EvilBrains *Settings → Secrets and variables → Actions → Variables* proměnná
   `SYNC_APP_CLIENT_ID` s *Client ID* App. Tím se přenos zapne.
6. *Actions → Propagate → Run workflow* ověří nastavení.
