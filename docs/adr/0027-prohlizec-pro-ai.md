# ADR-0027: AI zkouší v prohlížeči přes rozšíření Claude in Chrome

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Práce s AI
- **Důvod:** potvrzený vlastníkem

## Kontext

AI má k prohlížeči dvě cesty: rozšíření v Chromu vlastníka a prohlížeč zabudovaný v aplikaci Claude.
Zabudovaný vlastníkovi spolehlivě nefunguje a volbu musel pokaždé upřesnit.

## Rozhodnutí

- Cokoli AI zkouší ručně v prohlížeči, tedy běžící aplikaci, produkci, Seq nebo jiný web, jde přes
  rozšíření Claude in Chrome.
- Když rozšíření není dostupné, AI to řekne a tu část nechá nevyzkoušenou.
- Testy v Playwrightu a snímky do pull requestu běží dál ve vlastním Chromiu.
- Pravidlo mají všechny repozitáře ve společném `browser.md`.

## Zvažované alternativy

- Zabudovaný prohlížeč jako výchozí nebo náhradní: vlastníkovi spolehlivě nefunguje.

## Důsledky

- Rozšíření pracuje v Chromu vlastníka, s jeho přihlášením, a potřebuje, aby Chrome běžel.
- Ve vzdáleném prostředí bez rozšíření zůstane ruční zkouška neudělaná.

## Zdroje

- [browser.md](../../base/common/.claude/rules/browser.md)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
