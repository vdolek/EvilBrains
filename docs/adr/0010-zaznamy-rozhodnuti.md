# ADR-0010: Významná rozhodnutí se zapisují jako ADR se stejnou šablonou a pravidly

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** potvrzený vlastníkem

## Kontext

Při vzniku dalších aplikací se část rozhodnutí ztratila, protože nebyla nikde zapsaná.

## Rozhodnutí

- Každý repozitář vede ADR v `docs/adr/` podle stejné šablony, pravidel a podoby rejstříku.
- Významné je rozhodnutí, které určuje tvar aplikace nebo způsob práce a jehož změna by se dotkla
  víc míst než jednoho souboru.
- ADR píše i důvod a co platilo dřív a uvádí, odkud důvod je.
- Rozhodnutí společné všem má ADR tady a každá aplikace má vlastní, bez odkazu sem.

## Zvažované alternativy

- Jen pravidla bez důvodů: důvod se nedal dohledat.
- Zapisovat i zrušená rozhodnutí zpětně: vlastník chtěl jen platný stav.

## Důsledky

- Společné rozhodnutí se zapisuje víckrát.
- Rejstřík ukazuje stav rozhodnutí; odkud je důvod, říká jen ADR samo.

## Zdroje

- [Pravidla a šablona](../../base/common/docs/adr/README.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
