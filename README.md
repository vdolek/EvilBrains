# EvilBrains

Společný základ aplikací EvilCase, EvilQuiz a EvilStock a repozitáře docker-home: pravidla pro AI,
šablony a workflow GitHubu, skripty a pravidla dokumentace. Vychází z něj i každá další aplikace.

Každý repozitář má vlastní kopii. Změna jde nejdřív sem a po schválení ji workflow přenese pull
requestem do ostatních ([docs/zmena-zakladu.md](docs/zmena-zakladu.md)).

## Co tu je

| Cesta | Obsah |
| --- | --- |
| [base/](base/) | soubory, které mají repozitáře stejné; cesta uvnitř skupiny je cesta v cíli |
| [templates/](templates/) | předlohy, které si nová aplikace vyplní: `CLAUDE.md`, README, CI, publikace image, Dependabot, nasazení |
| [manifest.json](manifest.json) | který repozitář bere které skupiny a kde se smí lišit |
| [scripts/sync.mjs](scripts/sync.mjs) | porovná repozitář se základem, nebo do něj základ zapíše |
| [scripts/propagate.mjs](scripts/propagate.mjs) | přenese změnu základu do repozitářů pull requestem; spouští ho workflow |
| [github/](github/) | pravidla větví a štítky pro nastavení GitHubu |
| [docs/adr/](docs/adr/README.md) | rozhodnutí, která platí pro všechny repozitáře, a jejich důvody |
| [docs/nastaveni-githubu.md](docs/nastaveni-githubu.md) | kontrolní seznam nastavení repozitáře |
| [docs/nova-aplikace.md](docs/nova-aplikace.md) | založení nové aplikace krok za krokem |

## Skupiny

| Skupina | Obsah | Kdo ji bere |
| --- | --- | --- |
| `common` | psaní, práce s GitHubem, šablony pull requestu a review, štítky, ADR | všechny repozitáře |
| `repository` | pravidla o instrukcích, plánování změn, šablony issues | aplikace a tento repozitář |
| `app` | společná pravidla kódu, testů a obrazovek, snímky, licence, spuštění nasazení | aplikace |
| `dotnet` | pravidla C# a logování, zámek a limit instrukcí, příprava prostředí, šablona SDD | aplikace v .NET |
| `frontend` | příprava prostředí | aplikace bez backendu |
| `limits-node` | limit instrukcí bez PowerShellu | aplikace bez backendu a tento repozitář |

Kód aplikací, jejich vlastní pravidla, tajemství ani údaje o nasazení sem nepatří.

## Kontrola

Potřebuje Node.js 22.18 nebo novější, nic se neinstaluje.

```
node scripts/sync.mjs check EvilQuiz ../EvilQuiz
```

Skript vypíše chybějící a odlišné soubory a akce, které nejsou připnuté na commit. Verze připnutých
akcí neporovnává, protože je v každém repozitáři posouvá Dependabot.
