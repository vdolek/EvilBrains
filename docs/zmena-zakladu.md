# Změna společného základu

1. Změna se udělá v `base/` nebo `templates/` a s ní `write` do tohoto repozitáře:

   ```
   node scripts/sync.mjs write EvilBrains .
   ```

   Významné rozhodnutí nese ADR ve stejném pull requestu.
2. Vlastník pull request schválí a sloučí.
3. Workflow [propagate.yml](../.github/workflows/propagate.yml) založí v každém repozitáři, kterého
   se změna týká, pull request s novou kopií. Sloučí ho vlastník.
4. Co workflow nepřenese, udělá pull request v daném repozitáři: vlastní ADR ke změněnému rozhodnutí,
   smazání souboru, změnu souboru, ve kterém má repozitář povolenou odchylku, a zkrácení
   instrukcí, když delší pravidlo překročí limit repozitáře. Limit workflow zvedne jen o nový soubor
   pravidel. Popis ani commit
   nezmiňují tento repozitář ani jinou aplikaci.

## Vlastní změna v kopii

Kopii, která neodpovídá žádné verzi základu, workflow nepřepíše a zapíše ji do issue *Shared files
differ from the base*. Změna se buď převezme do `base/`, nebo se v repozitáři zruší, nebo se povolí v
`manifest.json`. Issue se zavře samo při dalším běhu.

Pull request zavřený bez sloučení založí další běh znovu; trvalý rozdíl patří do `deviations`.

Workflow se spouští i každé pondělí a ručně v *Actions → Propagate → Run workflow*. Ručně kopii zapíše
i `node scripts/sync.mjs write <repozitář> <adresář s jeho klonem>`.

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
