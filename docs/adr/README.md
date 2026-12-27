# ADR — záznamy rozhodnutí

ADR (architecture decision record) zapisuje jedno významné rozhodnutí: co platí, proč a z čeho se
vybíralo. Co už říká jiný dokument nebo pravidlo, neopisuje a odkazuje na to.

## Pravidla

- Významné je rozhodnutí, které určuje tvar aplikace nebo způsob práce a jehož změna by se dotkla
  víc míst než jednoho souboru.
- Nové nebo změněné významné rozhodnutí má ADR ve stejném pull requestu jako změna sama.
- ADR vzniká ze šablony [0000-sablona.md](0000-sablona.md) a píše se česky.
- Soubor je `NNNN-slug.md`, slug bez diakritiky. Číslo se nemění a znovu nepoužívá.
- Změněné rozhodnutí je nové ADR a původní dostane stav `Nahrazeno ADR-NNNN`. Rozhodnutí, které
  přestalo platit bez náhrady, dostane stav `Zrušeno`. Upřesnění, které rozhodnutí nemění, se zapíše
  do stávajícího ADR.
- Když nové ADR nahradí jen část staršího, starší dál platí a u dotčeného bodu na nové odkáže.
- ADR říká jen to, co je známé. Co známé není, tak označí.
- ADR mluví jen o tomto repozitáři. Neobsahuje osobní údaje ani tajemství, příklady jsou smyšlené.

## Pole

- **Datum rozhodnutí** je den, kdy rozhodnutí vstoupilo do větve `master`.
- **Oblast** je jedna z oblastí níže.
- **Důvod** říká, odkud je důvod rozhodnutí:
  - `doložený`: je zapsaný ve zdrojích ADR;
  - `potvrzený vlastníkem`: řekl ho nebo potvrdil vlastník a v repozitáři jinde není;
  - `odvozený`: nikde zapsaný není. ADR ho odvozuje z kódu a souvislostí a označuje to.

## Oblasti

Oblast určuje téma rozhodnutí, ne místo, kde se projeví:

- Produkt a rozsah: k čemu aplikace je a co nedělá
- Architektura: vrstvy, procesy, stack
- Data: schéma, úložiště, enumerace, export
- API a integrace: smlouva API, vnější zdroje
- Frontend a UI: vzhled, ovládání, podporované prohlížeče, hlášení chyb
- Bezpečnost a přihlášení: přihlášení, hlavičky, vyhledávače, tajemství, výměna klíčů, zranitelnosti
- Testování a kvalita: rozsah testů, styl kódu, lint
- CI, verze a závislosti: brána CI, oprávnění workflow, číslování a publikace image, balíčky
- Nasazení a provoz: image, proxy, prostředí, dohled
- Telemetrie: logy a trasy
- Práce s AI: pull requesty, review, štítky, plán, kresba, snímky, instrukce
- Dokumentace a pravidla repozitáře: ADR, jazyk, veřejnost repozitáře

## Rejstřík

| ADR | Rozhodnutí | Oblast | Datum | Stav |
| --- | --- | --- | --- | --- |
| [0001](0001-spolecny-zaklad-a-kopie.md) | Společný základ je vzor a každý repozitář má vlastní kopii | Dokumentace a pravidla repozitáře | 2026-12-26 | Platí |
| [0002](0002-repozitar-mluvi-jen-o-sobe.md) | Repozitář aplikace mluví jen o své aplikaci | Dokumentace a pravidla repozitáře | 2026-12-26 | Platí |
| [0003](0003-kod-se-nesdili.md) | Kód se mezi aplikacemi nesdílí | Architektura | 2026-12-26 | Platí |
| [0004](0004-co-zustava-ruzne.md) | Technologie frontendu a vzhled zůstávají různé | Frontend a UI | 2026-12-26 | Platí |
| [0005](0005-jazyk-a-styl-textu.md) | Dokumentace je česky, kód a historie gitu anglicky, texty na GitHubu dvojjazyčně | Dokumentace a pravidla repozitáře | 2026-12-26 | Platí |
| [0006](0006-pull-requesty-review-a-slucovani.md) | Změna jde pull requestem po review od AI a slučuje ji jen vlastník | Práce s AI | 2026-12-26 | Platí |
| [0007](0007-plan-kresba-a-rada-pull-requestu.md) | Větší změna má schválený plán a kresbu, jde řadou pull requestů a opravy patří do původních commitů | Práce s AI | 2026-12-26 | Platí |
| [0008](0008-stitky-stavu-pull-requestu.md) | Stav práce AI na pull requestu a issue nese jeden štítek a udržuje ho workflow | Práce s AI | 2026-12-26 | Platí |
| [0009](0009-instrukce-pro-ai.md) | Instrukce pro AI jsou krátká pravidla v repozitáři a mění je jen vlastník | Práce s AI | 2026-12-26 | Platí |
| [0010](0010-zaznamy-rozhodnuti.md) | Významná rozhodnutí se zapisují jako ADR se stejnou šablonou a pravidly | Dokumentace a pravidla repozitáře | 2026-12-26 | Platí |
| [0011](0011-ci-a-zavislosti.md) | CI má nejmenší oprávnění a akce připnuté na commit, závislosti hlídá Dependabot | CI, verze a závislosti | 2026-12-26 | Platí |
| [0012](0012-image-verze-a-vydani.md) | Aplikace je jeden image, verzi určuje tag vydání a edge se týdně sestavuje znovu | CI, verze a závislosti | 2026-12-26 | Platí |
| [0013](0013-produkce-a-staging.md) | Aplikace má produkci a staging a nasazuje se sama; schválením produkce je vydání | Nasazení a provoz | 2026-12-26 | Platí |
| [0014](0014-verejne-repozitare-bez-licence.md) | Repozitáře aplikací jsou veřejné ke čtení, bez licence k užití a bez skutečných dat | Dokumentace a pravidla repozitáře | 2026-12-26 | Platí |
| [0015](0015-kod-a-testy.md) | Čitelný kód má přednost před obranným a testuje se jen to, co hlídá skutečnou chybu | Testování a kvalita | 2026-12-26 | Platí |
| [0016](0016-telemetrie-otlp.md) | Aplikace se serverem posílá logy a trasy přes OTLP | Telemetrie | 2026-12-26 | Platí |
| [0017](0017-zranitelnosti-a-klice.md) | Zranitelnosti hlídá GitHub, klíče se mění jen při úniku nebo vypršení | Bezpečnost a přihlášení | 2026-12-26 | Platí |
| [0018](0018-prohlizece-a-pristupnost.md) | Podporují se poslední verze Chrome, Edge a Safari a základ přístupnosti | Frontend a UI | 2026-12-26 | Nahrazeno ADR-0021 |
| [0019](0019-navrat-verze-a-dohled.md) | Návrat ke starší verzi po migraci ani dohled se předem neřeší | Nasazení a provoz | 2026-12-26 | Platí |
| [0020](0020-predkompilovany-image-dotnet.md) | Image .NET aplikace nese předkompilovaný kód | Nasazení a provoz | 2026-12-26 | Platí |
| [0021](0021-podporovane-prohlizece.md) | Podporují se poslední verze Chrome, Edge a Safari, přístupnost se neřeší | Frontend a UI | 2026-12-26 | Platí |
| [0022](0022-co-se-loguje.md) | .NET aplikace loguje jeden záznam na požadavek a výsledky, nikdy obsah | Telemetrie | 2026-12-26 | Platí |
| [0024](0024-bezpecnostni-hlavicky.md) | Aplikace posílají stejné a co nejpřísnější bezpečnostní hlavičky | Bezpečnost a přihlášení | 2026-12-27 | Platí |
| [0025](0025-delka-instrukci.md) | Délku instrukcí hlídá volný limit na soubor a otázka při review | Práce s AI | 2026-12-27 | Platí |
| [0026](0026-enumerace-je-text.md) | S enumerací se vždy pracuje jako s textem | Data | 2026-12-27 | Platí |
| [0027](0027-prohlizec-pro-ai.md) | AI zkouší v prohlížeči přes rozšíření Claude in Chrome | Práce s AI | 2026-12-27 | Platí |
| [0028](0028-lint-a-format-typescriptu.md) | Vlastní TypeScript kontroluje ESLint a Prettier, i v CI | Testování a kvalita | 2026-12-27 | Platí |
| [0029](0029-presne-verze-balicku.md) | Balíčky npm mají přesné verze a aplikace stejný Node.js i pnpm | CI, verze a závislosti | 2026-12-27 | Platí |
| [0030](0030-zakaz-vyhledavacu.md) | Aplikace zakazují indexování všem vyhledávačům | Bezpečnost a přihlášení | 2026-12-27 | Platí |
| [0031](0031-snimky-pred-a-po.md) | Popis pull requestu končí tabulkou snímků před změnou a po ní | Práce s AI | 2026-12-27 | Platí |
| [0032](0032-okno-pro-necekane-chyby.md) | Nečekaná chyba otevře okno s popisem a podrobnostmi ke zkopírování | Frontend a UI | 2026-12-27 | Platí |
