# ADR-0017: Zranitelnosti hlídá GitHub, klíče se mění jen při úniku nebo vypršení

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Bezpečnost a přihlášení
- **Důvod:** potvrzený vlastníkem

## Kontext

O skenování ani o výměně klíčů rozhodnuto nebylo.

## Rozhodnutí

- Veřejné repozitáře mají zapnutá upozornění Dependabotu na zranitelnosti a škodlivé balíčky, opravy
  zranitelností a hledání tajemství s ochranou při pushi.
- Veřejné repozitáře kontroluje CodeQL ve výchozím nastavení, všechny jazyky. Hlášení zranitelností
  přijímají soukromě.
- Soukromé repozitáře mají jen upozornění a opravy Dependabotu; docker-home bez oprav, aktualizace mu
  otevírá Renovate.
- Klíč nebo token se mění při podezření na únik a při vypršení. Pravidelný plán výměny není.
- `deploy/README.md` aplikace má u každého klíče postup výměny a co výměna rozbije.

## Zvažované alternativy

- CodeQL vypnutý, dokud neuvádí podporu .NET 11: vlastník ho chce i tak.
- Pravidelná výměna klíčů: vlastník ji nechce.

## Důsledky

- CodeQL uvádí podporu .NET do verze 10, v kódu pro .NET 11 proto může chyby přehlédnout. Hlavní
  kontrolou zůstávají analyzátory při sestavení a review.
- Hledání tajemství a CodeQL jsou v soukromých repozitářích placené, proto tam nejsou.
- Základní image hlídá Dependabot jen podle značky; opravy jejich balíčků přináší týdenní sestavení
  ([ADR-0012](0012-image-verze-a-vydani.md)).

## Zdroje

- [Nastavení GitHubu](../nastaveni-githubu.md)
- [Jazyky, které podporuje CodeQL](https://codeql.github.com/docs/codeql-overview/supported-languages-and-frameworks/)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
