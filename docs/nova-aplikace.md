# Nová aplikace

1. **Repozitář.** Založí ho vlastník pod účtem `vdolek`, s větví `master`, a dá přístup účtu
   EvilBrainsBot. Veřejný je, jen když v něm nebude nic tajného
   ([SHR-0010](adr/shared/SHR-0010-verejne-repozitare-bez-licence.md)).
2. **Záznam v [manifest.json](../manifest.json).** Skupiny `common`, `repository`, `app`, `license`, `subproject`
   a podle technologie `dotnet`, nebo `frontend` a `limits-node`; `COPYRIGHT_YEARS` pro licenci. Zkratka
   repozitáře pro jeho ADR se doplní mezi vlastní ADR ve [scripts/adr.mjs](../scripts/adr.mjs). Jde pull requestem sem.
3. **Základ a předlohy.** V klonu nového repozitáře:

   ```
   node scripts/sync.mjs init <Aplikace> <adresář s klonem>
   ```

   Doplní se místa v `<…>`: `CLAUDE.md`, `README.md`, `deploy/README.md`. V `CI.yml` a
   `renovate.json` zůstanou jen kroky a skupiny, které aplikace má. V `Docker.yml` se oprávnění
   volaného CI zúží na ta, která potřebuje. U .NET se v `Dockerfile` doplní sestavení
   frontendu a název assembly ([SHR-0015](adr/shared/SHR-0015-predkompilovany-image-dotnet.md)). Do `.gitignore`
   a `.dockerignore` se přidají výstupy sestavení.

   Úloha `image` v `CI.yml` sestaví image, spustí ho a zeptá se aplikace. U .NET potřebuje službu
   `postgres` v `deploy/docker-compose.dev.yml`, s databází pojmenovanou po aplikaci, a `/health/ready`.
   Bez backendu potřebuje `/healthz` na portu 8080.

   Projekt hostu v .NET zapíná předkompilaci a nepouští do image vývojové nastavení:

   ```xml
   <PropertyGroup>
     <PublishReadyToRun Condition="'$(RuntimeIdentifier)' != ''">true</PublishReadyToRun>
   </PropertyGroup>
   <ItemGroup>
     <Content Update="appsettings.Development.json" CopyToPublishDirectory="Never" />
   </ItemGroup>
   ```
4. **Společná ADR.** V `docs/adr/tags.json` nového repozitáře se vyberou štítky, které odebírá:

   | Štítek | Pro koho |
   | --- | --- |
   | `all` | každý repozitář |
   | `deployed-app` | aplikace, která se sestavuje do vlastního image a nasazuje |
   | `typescript` | kód v TypeScriptu |
   | `web-ui` | obrazovky v prohlížeči |
   | `dotnet` | server v .NET |
   | `web-api` | aplikace s vlastním API |
   | `react`, `angular`, `blazor` | frontend v daném frameworku |

   `all` je povinný. `react`, `angular` a `blazor` vyžadují i `web-ui`, `dotnet` a `web-api` i
   `deployed-app`.

   ```json
   ["all", "deployed-app", "typescript", "web-ui", "react"]
   ```

   Potom se v klonu tohoto repozitáře zapíše `docs/adr/shared/`; `init` ho nezapisuje:

   ```
   node scripts/adr.mjs write <adresář s klonem>
   ```

5. **Frontend.** U aplikace v Reactu se projde, jestli
   [SHR-0030](adr/shared/SHR-0030-frontend-v-reactu.md) sedí i na ni a jestli některé rozhodnutí
   EvilQuizu nepatří do společných. U Angularu totéž platí pro
   [SHR-0031](adr/shared/SHR-0031-frontend-v-angularu.md) a EvilStock, u Blazoru pro
   [SHR-0032](adr/shared/SHR-0032-frontend-v-blazoru.md) a EvilCase.
6. **První ADR.** K čemu aplikace je, technologie a co se odchyluje od zvyklostí. Soubory jsou
   `<ZKR>-0001-slug.md` se zkratkou repozitáře. Pravidla vlastní oblasti (data, API, vzhled) mají
   vlastní soubory v `.claude/rules/`.
7. **Nastavení GitHubu** podle [nastaveni-githubu.md](nastaveni-githubu.md). Kontrola v pravidlech
   větve jde vybrat, až jednou proběhne. Prostředí `docker-home` omezené na větev
   `master` musí existovat před prvním sloučením, jinak ho GitHub založí bez omezení. Totéž platí
   pro prostředí `automerge` a App pro slučování; repozitář se přidá i do instalace Renovate.
   GitHub App pro synchronizaci se do repozitáře nainstaluje a
   dostane bypass podle [synchronizace-adr.md](synchronizace-adr.md). Teprve potom se do záznamu v
   [manifest.json](../manifest.json) doplní `requiredCheck` se jménem povinné kontroly, pull requestem
   sem: jeden cíl bez App shodí token pro všechny.
8. **Větev pro snímky.** Osiřelá větev `docs/images`:

   ```
   commit=$(git commit-tree "$(git mktree < /dev/null)" -m "Start the image branch")
   git push origin "$commit:refs/heads/docs/images"
   ```

9. **Vzhled.** Ikona a obrazovky se nejdřív nakreslí a schválí. Ikona se řídí `docs/app-icons.md` ze
   základu; zdroj, barvy a kresbu aplikace doplní pod *Tato aplikace*.
10. **Verze.** `GET /version` a okno s údaji o sestavení
   ([SHR-0008](adr/shared/SHR-0008-image-verze-a-vydani.md)). Verze `edge` počítá commity od posledního tagu,
   proto první commit dostane tag `v0.0.0` bez vydání:

   ```
   git tag v0.0.0 <první commit>
   git push origin v0.0.0
   ```

11. **Nasazení.** Produkci a staging založí docker-home podle svých pravidel; aplikace dostane tajemství
   `DOCKER_HOME_TOKEN` v prostředí `docker-home`, po ověření, že je
   omezené na `master`
   ([SHR-0027](adr/shared/SHR-0027-token-nasazeni-v-prostredi.md)).
12. **Kontrola.** `node scripts/sync.mjs check <Aplikace> <adresář s klonem>` a
    `node scripts/adr.mjs check <adresář s klonem>` nehlásí žádný rozdíl.
