# ADR-0008: Stav práce AI na pull requestu a issue nese jeden štítek a udržuje ho workflow

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Práce s AI
- **Důvod:** odvozený

## Kontext

Pull request se otevírá rovnou k review, takže z něj není vidět, zda na něm AI ještě pracuje, nebo
čeká na vlastníka.

## Rozhodnutí

- Otevřený pull request z větve `claude/` má právě jeden štítek: `agent-in-progress`, `agent-done`,
  nebo `waiting-for-agent`. Vedle něj stojí `ci-failed`.
- Štítky mění AI na začátku a na konci práce, ostatní dorovnává `pr-state.yml`: nový pull request,
  dva štítky najednou, záznam review, komentář vlastníka, výsledek CI a zavření.
- Zrušený běh CI `ci-failed` nepřidá, překročený časový limit ano.
- Issue, na kterém AI pracuje, nese tentýž štítek, dokud nevznikne pull request; pak ho nese pull
  request. Issue, které skončí bez pull requestu, dostane `agent-done`.
- První štítek dává issue AI nebo vlastník. Workflow pak drží jen jeden, po komentáři vlastníka
  přepne `agent-done` na `waiting-for-agent`, při zavření štítek odebere a po znovuotevření nastaví
  `waiting-for-agent`, pokud na něm AI nepracuje. Issue, které štítek nikdy nemělo, se nedotkne.
- Aplikace a tento repozitář mají jednu verzi workflow. docker-home má vlastní, která kvůli placeným
  minutám vynechá zbytečné běhy; štítky se v něm chovají stejně a důvod zapisuje jeho ADR.

## Zvažované alternativy

- Koncept (draft) místo štítků. Odvozeno: rozliší jen dva stavy.
- Štítky jen v rukou AI. Odvozeno: přerušená práce by nechala neplatný štítek.
- Štítky jen na pull requestech: tak to měly EvilQuiz a EvilStock. Vlastník je chce i na issues.
- `agent-in-progress` na každém novém issue. Odvozeno: issue bývá jen záznam, na kterém nikdo
  nepracuje.

## Důsledky

- Překročený časový limit hlásí GitHub také jako zrušení. Workflow ho pozná podle textu poznámky
  GitHubu; kdyby se text změnil, `ci-failed` po něm nepřibude.
- Workflow pozná text od AI podle patičky; text bez ní bere jako vlastníkův.
- Změnu chování je třeba do workflow docker-home přepsat ručně, kontrola shody ji nenajde.
- Pull requesty Dependabotu a z forků štítek stavu nemají.
- `waiting-for-agent` na issue AI nespouští.

## Zdroje

- [pr-state.yml](../../base/common/.github/workflows/pr-state.yml),
  [labels.json](../../github/labels.json)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
