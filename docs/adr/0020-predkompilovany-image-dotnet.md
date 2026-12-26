# ADR-0020: Image .NET aplikace nese předkompilovaný kód

- **Stav:** Platí
- **Datum rozhodnutí:** 2026-12-26
- **Oblast:** Nasazení a provoz
- **Důvod:** potvrzený vlastníkem

## Kontext

První požadavky po startu čekaly na překlad kódu za běhu. V EvilStocku trvalo první načtení
v produkci 7 až 11 sekund, další 1 až 1,7 sekundy.

## Rozhodnutí

- Host se publikuje s `PublishReadyToRun` pro Alpine (`linux-musl`) a architekturu, pro kterou se
  image sestavuje. Obnova závislostí dostane stejnou platformu jako publikace.
- `TieredPGO` je vypnuté.
- Obě vlastnosti nastavuje projekt hostu, ne příkaz v `Dockerfile`.
- Image dál používá běhové prostředí ze základního image (`--no-self-contained`).

## Zvažované alternativy

- Překlad jen za běhu: platil dřív.
- Volba `-p:PublishReadyToRun=true` v příkazu: přenese se i na odkazovaný frontend ve WebAssembly a
  jeho publikace skončí chybou NETSDK1095. Bez takového frontendu funguje, používá ji EvilStock.
- Zapnuté `TieredPGO`: profilování předkompilovaného kódu zpomalovalo další požadavky po startu.

## Důsledky

- V EvilStocku trval na syntetických datech s 0,8 CPU start 1,8 s místo 3 s a první náročný požadavek
  1,4–1,6 s místo 2,9–3,6 s, ten spolu s další úpravou. V produkci změřeno není.
- Image je větší a jeho sestavení trvá déle.
- Přínos si aplikace změří před změnou a po ní.

## Zdroje

- [Předloha Dockerfile](../../templates/dotnet/Dockerfile)
- [PR 351 v EvilStocku](https://github.com/vdolek/EvilStock/pull/351)
- Rozhodnutí vlastníka z 2026-12-26, mimo repozitář
