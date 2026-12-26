# ADR-0005: Dokumentace je česky, kód a historie gitu anglicky, texty na GitHubu dvojjazyčně

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Dokumentace a pravidla repozitáře
- **Důvod:** potvrzený vlastníkem

## Kontext

Texty píše převážně AI a čte je vlastník.

## Rozhodnutí

- Anglicky: kód a konfigurace s komentáři, hlášení skriptů, názvy kroků workflow, instrukce pro AI,
  licence, zprávy commitů a názvy pull requestů a issues.
- Česky: dokumentace, README, ADR a texty rozhraní.
- Ostatní texty na GitHubu: nejdřív anglicky, pod oddělovačem česky.
- Text říká, co platí, nejmenším počtem slov. Proč a co platilo dřív, říká jen ADR.

Důvod: historie gitu a kód mají být anglicky, texty ke každodennímu čtení i česky pro pohodlí
vlastníka.

## Zvažované alternativy

- Vše anglicky kromě rozhraní: platilo dřív.
- Vše česky včetně commitů: platilo několik hodin 2026-12-26; vlastník ho nahradil.

## Důsledky

- Popisy a komentáře mají dvojnásobnou délku a obě verze se mění spolu.
- Zpráva commitu v `master` se skládá z názvu pull requestu a zpráv commitů, aby v ní nebyla čeština.

## Zdroje

- [writing.md](../../base/common/.claude/rules/writing.md)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
