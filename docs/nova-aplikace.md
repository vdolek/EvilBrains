# Nová aplikace

1. **Repozitář.** Založí ho vlastník pod účtem `vdolek`, s větví `master`, a dá přístup účtu
   EvilBrainsBot. Veřejný je, jen když v něm nebude nic tajného
   ([ADR-0014](adr/0014-verejne-repozitare-bez-licence.md)).
2. **Záznam v [manifest.json](../manifest.json).** Skupiny `common`, `repository`, `app` a podle
   technologie `dotnet`, nebo `frontend` a `limits-node`; `COPYRIGHT_YEARS` pro licenci. Jde pull
   requestem sem.
3. **Základ a předlohy.** V klonu nového repozitáře:

   ```
   node scripts/sync.mjs init <Aplikace> <adresář s klonem>
   ```

   Doplní se místa v `<…>`: `CLAUDE.md`, `README.md`, `deploy/README.md`. V `CI.yml` a
   `dependabot.yml` zůstanou jen kroky a skupiny, které aplikace má. V `Docker.yml` se oprávnění
   volaného CI zúží na ta, která potřebuje. U .NET se v `Dockerfile` doplní sestavení
   frontendu a název assembly ([ADR-0020](adr/0020-predkompilovany-image-dotnet.md)). Do `.gitignore`
   a `.dockerignore` se přidají výstupy sestavení.

   Projekt hostu v .NET zapíná předkompilaci a nepouští do image vývojové nastavení:

   ```xml
   <PropertyGroup>
     <PublishReadyToRun Condition="'$(RuntimeIdentifier)' != ''">true</PublishReadyToRun>
   </PropertyGroup>
   <ItemGroup>
     <Content Update="appsettings.Development.json" CopyToPublishDirectory="Never" />
   </ItemGroup>
   ```
4. **První ADR.** K čemu aplikace je, technologie a co se odchyluje od zvyklostí. Pravidla vlastní
   oblasti (data, API, vzhled) mají vlastní soubory v `.claude/rules/`. Limit instrukcí se nastaví
   podle jejich skutečné délky.
5. **Nastavení GitHubu** podle [nastaveni-githubu.md](nastaveni-githubu.md). Kontrola v pravidlech
   větve jde vybrat, až jednou proběhne.
6. **Větev pro snímky.** Osiřelá větev `docs/images`:

   ```
   commit=$(git commit-tree "$(git mktree < /dev/null)" -m "Start the image branch")
   git push origin "$commit:refs/heads/docs/images"
   ```

7. **Vzhled.** Ikona a obrazovky se nejdřív nakreslí a schválí. Ikona: dlaždice 512 × 512 s přechodem
   ve vlastní barvě aplikace, bílý obrázek se zaoblenými konci, menší obrázek v maskovatelné ikoně.
8. **Verze.** `GET /version` a okno s údaji o sestavení
   ([ADR-0012](adr/0012-image-verze-a-vydani.md)). Verze `edge` počítá commity od posledního tagu,
   proto první commit dostane tag `v0.0.0` bez vydání:

   ```
   git tag v0.0.0 <první commit>
   git push origin v0.0.0
   ```

9. **Nasazení.** Produkci a staging založí docker-home podle svých pravidel; aplikace dostane tajemství
   `DOCKER_HOME_TOKEN`.
10. **Kontrola.** `node scripts/sync.mjs check <Aplikace> <adresář s klonem>` nehlásí žádný rozdíl. Repozitář se
    přidá do instalace GitHub App pro [přenos základu](nastaveni-githubu.md#přenos-základu).
