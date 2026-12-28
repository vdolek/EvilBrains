# Změna společného základu

Návrh obecné změny z podřízeného projektu se nejdřív probere s vlastníkem
([SHR-0039](adr/shared/SHR-0039-obecne-zmeny-pres-evilbrains.md)).

1. Změna se udělá v `base/` nebo `templates/` a s ní `write` do tohoto repozitáře:

   ```
   node scripts/sync.mjs write EvilBrains .
   ```

   Významné rozhodnutí nese ADR ve stejném pull requestu.
2. Vlastník pull request schválí a sloučí.
3. V každém repozitáři, kterého se změna týká, vznikne pull request s novou kopií:

   ```
   node scripts/sync.mjs write <repozitář> <adresář s jeho klonem>
   ```

   Popis ani commit nezmiňují jinou aplikaci a EvilBrains jen jako nadřazený projekt. Změněné společné
   rozhodnutí se píše tady v `docs/adr/shared/` a repozitáře dostanou kopii.
4. `check` potom nehlásí žádný rozdíl.

Společná ADR z `docs/adr/shared/` se kopírují sama, viz
[synchronizace-adr.md](synchronizace-adr.md).

## Co je kopie a co ne

- Soubor z `base/` je v cíli doslova stejný. Pravidlo jen pro jednu aplikaci má vlastní soubor
  jiného jména, například `.claude/rules/data.md`, nebo stojí v jejím `CLAUDE.md`.
- Soubory v `sharedPart` v `manifest.json` mají společnou část po uvedený nadpis, například
  `docs/adr/README.md` po rejstřík nebo `src/.editorconfig` po `# Project-specific`. Zbytek je vlastní
  a `write` ho zachová. Když v souboru nadpis chybí, `write` ho přeskočí a skončí chybou; nadpis se
  nejdřív srovná ručně.
- Verze připnutých akcí a nástrojů v `dotnet-tools.json` se neporovnávají, posouvá je Dependabot.
- Přípravu prostředí aplikace v .NET doplňuje `.claude/hooks/session-start.project.sh`.
- Soubor z `templates/` si aplikace vyplní a dál se neporovnává.
- Když se repozitář smí v souboru ze své skupiny lišit, má v `manifest.json` záznam v `deviations`
  s důvodem.
- `write` nemaže soubory, které základ přestal obsahovat, ani jejich starší umístění.
