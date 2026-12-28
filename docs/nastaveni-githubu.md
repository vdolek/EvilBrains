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
  konverzace, úspěšná kontrola `Lint, Build and Test`, větev nejde založit, smazat ani přepsat.
  Kontrola se jmenuje podle úlohy v `CI.yml`; docker-home má `validate`.
  U aplikací se po importu přidá druhá povinná kontrola `Build and start the image`.
- [docs-images.json](../github/rulesets/docs-images.json): větev se snímky nejde smazat ani přepsat.
  Jen u aplikací.

Vlastní pull request vlastník schválit nemůže, proto ho zakládá jiný účet.

## Actions → General

- *Workflow permissions*: **Read repository contents and packages permissions**.
- **Allow GitHub Actions to create and approve pull requests** vypnuto.

## Advanced Security

Podle [SHR-0013](adr/shared/SHR-0013-zranitelnosti-a-klice.md). Všechny repozitáře:

- **Dependabot alerts** a **Malware alerts** zapnuté, Renovate je čte.
- **Dependabot security updates** a **Grouped security updates** vypnuté.

Navíc veřejné repozitáře:

- **Private vulnerability reporting** zapnuté.
- **Secret Protection** a **Push protection** zapnuté.
- **CodeQL analysis** → *Set up* → *Default*, všechny jazyky.

## Renovate

Aplikace a tento repozitář; docker-home se řídí svými pravidly. Podle
[SHR-0040](adr/shared/SHR-0040-renovate.md).

- Repozitář je v instalaci GitHub App **Renovate** (Mend).
- GitHub App pro slučování (*Repository permissions*: **Contents**, **Pull requests** a
  **Workflows: Read and write**) je nainstalovaná v repozitáři.
- *Settings → Rules → Rulesets → master → Bypass list*: tato App, režim **For pull requests only**.
- *Settings → Environments* → `automerge`, *Deployment branches and tags* jen `master`:
  secret `AUTOMERGE_APP_PRIVATE_KEY` a variable `AUTOMERGE_APP_CLIENT_ID`. Prostředí musí existovat
  před prvním sloučením workflow, jinak ho GitHub založí bez omezení.

## Štítky

[labels.json](../github/labels.json) drží společnou sadu štítků. Založí je, existující upraví:

```
jq -r '.[] | [.name, .color, .description] | @tsv' github/labels.json |
  while IFS=$'\t' read -r name color description; do
    gh label create "$name" --repo vdolek/<repozitář> --color "$color" --description "$description" --force
  done
```

## Tajemství a přístupy

- `DOCKER_HOME_TOKEN` u aplikací v prostředí `docker-home`, které smí použít jen `master`: fine-grained token jen pro docker-home, oprávnění
  *Actions: Read and write*.
- `AUTOMERGE_APP_PRIVATE_KEY` v prostředí `automerge`: privátní klíč App pro slučování. Výměna:
  v App vygenerovat nový klíč (*Generate a private key*), nahradit secret v každém prostředí
  `automerge` a starý klíč zrušit. Při úniku zrušit starý hned po vygenerování nového,
  až potom měnit secrety. Dokud secret neplatí, pull requesty od Renovate se samy neslučují.
- Účet EvilBrainsBot má do repozitáře zápis.
- Balíček image je veřejný, když je veřejný repozitář.
