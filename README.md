# EvilBrains

Společný základ aplikací EvilCase, EvilQuiz a EvilStock a repozitáře docker-home: pravidla pro AI,
šablony a workflow GitHubu, skripty a pravidla dokumentace. Vychází z něj i každá další aplikace.

> **Proprietární software, všechna práva vyhrazena.** Repozitář je veřejný ke čtení, ne k užití.
> Žádné právo software spouštět, kopírovat, měnit ani šířit se neuděluje; viz
> [LICENSE.txt](LICENSE.txt). Než cokoli použijete, zeptejte se.

Každý repozitář má vlastní kopii. Změna jde nejdřív sem a po schválení ji repozitáře převezmou pull
requestem ([docs/zmena-zakladu.md](docs/zmena-zakladu.md)).

## Co tu je

| Cesta | Obsah |
| --- | --- |
| [base/](base/) | soubory, které mají repozitáře stejné; cesta uvnitř skupiny je cesta v cíli |
| [templates/](templates/) | předlohy, které si nová aplikace vyplní: `CLAUDE.md`, README, CI, publikace image, Renovate, nasazení |
| [manifest.json](manifest.json) | který repozitář bere které skupiny a kde se smí lišit |
| [scripts/sync.mjs](scripts/sync.mjs) | porovná repozitář se základem, nebo do něj základ zapíše |
| [github/](github/) | pravidla větví a štítky pro nastavení GitHubu |
| [docs/adr/](docs/adr/README.md) | rozhodnutí o tomto repozitáři a jejich důvody |
| [docs/adr/shared/](docs/adr/shared/README.md) | originály společných ADR |
| [docs/nastaveni-githubu.md](docs/nastaveni-githubu.md) | kontrolní seznam nastavení repozitáře |
| [docs/nova-aplikace.md](docs/nova-aplikace.md) | založení nové aplikace krok za krokem |

## Skupiny

| Skupina | Obsah | Kdo ji bere |
| --- | --- | --- |
| `common` | psaní, práce s GitHubem, šablony pull requestu a review, štítky, ADR, notifikace | všechny repozitáře |
| `repository` | pravidla o instrukcích, limit instrukcí, plánování změn, šablony issues, slučování Renovate | aplikace a tento repozitář |
| `app` | společná pravidla kódu, testů, frontendu a obrazovek, snímky, ikony, spuštění nasazení | aplikace |
| `license` | licence | aplikace a tento repozitář |
| `subproject` | předávání obecných změn do EvilBrains | podřízené projekty |
| `dotnet` | pravidla C#, serveru a logování, styl kódu, nástroje, zámek a kontrola délky instrukcí, příprava prostředí, šablona SDD | aplikace v .NET |
| `frontend` | příprava prostředí | aplikace bez backendu |
| `limits-node` | kontrola délky instrukcí bez PowerShellu | aplikace bez backendu a tento repozitář |

Kód aplikací, jejich vlastní pravidla, tajemství ani údaje o nasazení sem nepatří.

## Kontrola

Potřebuje Node.js 22.18 nebo novější, nic se neinstaluje.

```
node scripts/sync.mjs check EvilQuiz ../EvilQuiz
```

Skript vypíše chybějící a odlišné soubory a akce, které nejsou připnuté na commit. Verze připnutých
akcí a nástrojů .NET neporovnává, protože je v každém repozitáři posouvá Renovate.
