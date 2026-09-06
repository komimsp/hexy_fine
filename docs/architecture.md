# Architektura szkieletu

## Warstwy

1. Klienci: `app/` (aplikacja), `web/` (strona)
2. API: `server/`
3. Domena MSP2: `packages/`
4. Dane stałe: `data/`
5. Magazyny: `cache/`, `tmp/`, `storage/`, `logs/`
6. Konfiguracja: `config/`

## Moduły domenowe (`packages/`)

- `core` — typy, błędy, ścieżki
- `msp2` — sloty, warstwy, płeć, presety
- `avatar` — sesja i składanie avatara
- `wardrobe` — zakładanie / zdejmowanie itemów
- `coloring` — palety i tint
- `unity_assets` — AssetBundle / Addressables
- `catalog` — indeks itemów
- `cdn` — klient CDN MSP2
- `render` — scena do silnika
- `auth` — sesja użytkownika (kontrakt)
- `contracts` — wspólny opis API dla app i web

## Aplikacja (`app/`)

Host UI + silnik Spine + mostek sieciowy do `server/`.  
Nie otwiera i nie osadza Prop_Pet_Open.

## Strona (`web/`)

Frontend: logowanie, studio avatara, garderoba, komunikacja z tym samym API.  
`web/src/sync/app-bridge.ts` — miejsce na mostek strona ↔ aplikacja (to samo konto / ta sama sesja).
