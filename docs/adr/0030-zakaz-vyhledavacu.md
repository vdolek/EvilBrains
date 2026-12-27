# ADR-0030: Aplikace zakazují indexování všem vyhledávačům

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Bezpečnost a přihlášení
- **Důvod:** potvrzený vlastníkem

## Kontext

Produkční weby jsou veřejně dostupné a vyhledávačům nic neříkaly. V EvilQuizu je bez přihlášení celá
aplikace, v ostatních přihlašovací stránka.

## Rozhodnutí

- Každá odpověď aplikace, i chybová, nese `X-Robots-Tag: noindex, nofollow`.
- Hlavička stojí u bezpečnostních hlaviček ([ADR-0024](0024-bezpecnostni-hlavicky.md)): v .NET ji dává
  `SecurityHeadersMiddleware`, jinak nginx v image.
- `robots.txt` aplikace nemá a žádná adresa se v něm nezakazuje.
- Platí i pro produkci, dokud vlastník nerozhodne jinak.

## Zvažované alternativy

- `Disallow: /` v `robots.txt`: vyhledávač by stránku nenačetl, hlavičku by nepřečetl a adresu, na
  kterou odkazuje jiný web, by mohl dál uvádět.
- Značka `meta name="robots"`: platí jen pro HTML.
- Nechat EvilQuiz dohledatelný: vlastník ho zatím ve vyhledávačích nechce.

## Důsledky

- Už zaindexovaná adresa zmizí, až ji vyhledávač znovu načte.
- Hlavičku respektují vyhledávače, které pravidla dodržují. Přístup neomezuje.

## Zdroje

- [Google: Robots meta tag a X-Robots-Tag](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
