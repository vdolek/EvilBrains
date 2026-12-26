# Změna společného základu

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

   Popis ani commit nezmiňují tento repozitář ani jinou aplikaci. Změněné rozhodnutí má v aplikaci
   vlastní ADR.
4. `check` potom nehlásí žádný rozdíl.

## Co je kopie a co ne

- Soubor z `base/` je v cíli doslova stejný. Pravidlo jen pro jednu aplikaci má vlastní soubor
  jiného jména, například `.claude/rules/data.md`, nebo stojí v jejím `CLAUDE.md`.
- `docs/adr/README.md` a `docs/sdd/README.md` mají společnou část po rejstřík. Rejstřík je vlastní
  a `write` ho zachová. Když v souboru chybí nadpis, kterým vlastní část začíná, `write` ho přeskočí
  a skončí chybou; nadpis se nejdřív srovná ručně.
- Přípravu prostředí aplikace v .NET doplňuje `.claude/hooks/session-start.project.sh`.
- Soubor z `templates/` si aplikace vyplní a dál se neporovnává.
- Když se repozitář smí v souboru ze své skupiny lišit, má v `manifest.json` záznam v `deviations`
  s důvodem.
- `write` nemaže soubory, které základ přestal obsahovat, ani jejich starší umístění.
- Limit v `.claude/instruction-limits.json` závisí na velikosti aplikace a není společný.
