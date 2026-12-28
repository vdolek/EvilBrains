# EB-0002: Repozitář aplikace mluví jen o své aplikaci

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** odvozený

## Kontext

Aplikace sdílejí původ i pravidla a repozitáře aplikací jsou veřejné.

## Rozhodnutí

- V repozitáři aplikace není zmínka o jiné aplikaci: v kódu, dokumentaci, commitu ani pull requestu,
  ani nepřímo. EvilBrains smí jmenovat jen jako nadřazený projekt
  ([SHR-0039](shared/SHR-0039-obecne-zmeny-pres-evilbrains.md)).
- Společná ADR v `docs/adr/shared/` smějí mluvit o společném základu, synchronizaci a aplikacích
  obecně. Žádnou aplikaci nejmenují a EvilBrains jen jako nadřazený projekt.
- Jméno docker-home v nich smí být, protože ho nese workflow nasazení.
- Pravidlo i s výjimkou pro EvilBrains mají aplikace ve sdíleném `project.md`, docker-home ve svém
  `CLAUDE.md`.
- Původ a srovnání aplikací se vedou jen tady.

## Zvažované alternativy

- Uvádět, odkud je rozhodnutí převzaté: vlastník to odmítl, důvod neuvedl. Odvozeno: čtenář jedné
  aplikace jinou nezná a odkaz by zastaral.

## Důsledky

- Soubor v `base/` a `templates/` nesmí jmenovat žádnou aplikaci; hlídá to `sync.mjs lint`.
- Důvod převzatého pravidla musí ADR aplikace říct samo.

## Zdroje

- [project.md](../../base/app/.claude/rules/project.md)
- [scripts/sync.mjs](../../scripts/sync.mjs)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
