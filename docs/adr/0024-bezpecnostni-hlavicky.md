# ADR-0024: Aplikace posílají stejné a co nejpřísnější bezpečnostní hlavičky

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-27
- **Oblast:** Bezpečnost a přihlášení
- **Důvod:** potvrzený vlastníkem

## Kontext

Každá aplikace měla jinou sadu a proxy v docker-home přepisovala všem `Referrer-Policy` mírnější
hodnotou.

## Rozhodnutí

Každá odpověď aplikace, i chybová, nese:

| Hlavička | Hodnota |
| --- | --- |
| `Content-Security-Policy` | `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |
| `Permissions-Policy` | `accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), hid=(), idle-detection=(), local-fonts=(), magnetometer=(), microphone=(), midi=(), payment=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()` |

- Zdroj v CSP rozšíří jen aplikace, která bez něj nefunguje, a jen v dané direktivě:
  - EvilQuiz nic;
  - EvilStock `style-src 'self' 'unsafe-inline'`, protože Angular vkládá prvky `style`, a k tomu
    `style-src-attr 'none'`;
  - EvilCase `script-src 'self' 'wasm-unsafe-eval'` pro Blazor, `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob:` a `media-src 'self' blob:` pro náhled souborů.
- Obsah souborů v EvilCase má vlastní CSP `sandbox; frame-ancestors 'none'`.
- Odpovědi `/api/**` nesou `Cache-Control: no-store`.
- Hlavičky nastavuje aplikace a proxy je nepřepisuje. Jen `Strict-Transport-Security` posílá proxy,
  protože na ní končí TLS.
- Rozšíření zapíše aplikace do svého ADR.
- `X-Robots-Tag` k sadě přidává [ADR-0030](0030-zakaz-vyhledavacu.md).

## Zvažované alternativy

- Hlavičky jen na proxy: aplikace spuštěná bez ní by je neměla a proxy nezná, co aplikace potřebuje.
- `default-src 'self'`: platilo dřív; nová možnost prohlížeče by byla povolená, aniž o ní kdo rozhodl.
- `Cross-Origin-Embedder-Policy`: chrání jen stránku s oddělenou pamětí, kterou žádná aplikace
  nepoužívá.
- Zákaz dalších funkcí v `Permissions-Policy`: název, který prohlížeč nezná, hlásí jako chybu
  v konzoli. Seznam drží jen názvy, které Chromium zná.

## Důsledky

- Nový druh zdroje stránka nenačte, dokud ho CSP nepovolí.
- Změnu hlaviček rozhoduje vlastník předem, říká to `code.md`.

## Zdroje

- [code.md](../../base/app/.claude/rules/code.md)
- Rozhodnutí vlastníka z 2026-12-27, mimo repozitář
