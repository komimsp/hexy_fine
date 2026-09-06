# MSP2 `_preview.bundle` — raport techniczny i implementacja miniaturek

## 1. Zakres i najważniejszy wniosek

Analiza dotyczy wyłącznie miniaturek przedmiotów i kafelków sklepu, a nie renderowania awatara. Źródłem był dokładnie build:

- [MSP2.data?v=9c164c83a8d8](https://moviestarplanet2.com/Build/MSP2.data?v=9c164c83a8d8),
- konfiguracja uruchomieniowa na [moviestarplanet2.com](https://moviestarplanet2.com/),
- bieżące listingi Beauty Clinic i rzeczywiste pliki `_preview.bundle` z oficjalnego CDN MSP2.

Najważniejszy wynik: **klient MSP2 nie buduje miniatury `_preview` z modelu, kamery i świateł w czasie otwierania sklepu**. Bundle zawiera już gotową, wielowarstwową teksturę snapshotu. Klient:

1. pobiera bundle,
2. ładuje `Sprite`/`Texture2D`,
3. odczytuje uporządkowane kolory listingu,
4. składa strony atlasu shaderem MSP,
5. pokazuje wynik przez `RawImage` w kafelku sklepu.

Model, rig, kamera i światło należą do wcześniejszego, produkcyjnego procesu tworzenia snapshotu. Nie występują w sprawdzonych bundlach `_preview` i nie należy ich pobierać ani uruchamiać, aby wyświetlić istniejącą miniaturę.

## 2. Co znajduje się w analizowanym `MSP2.data`

Pobrany plik miał 28 928 158 bajtów i był skompresowany Brotli. Po rozpakowaniu miał 49 656 414 bajtów i nagłówek `UnityWebData1.0`. Archiwum zawierało:

| Wpis | Rozmiar |
|---|---:|
| `data.unity3d` | 20 617 015 B |
| `resources.resource` | 9 730 079 B |
| `RuntimeInitializeOnLoads.json` | 14 304 B |
| `ScriptingAssemblies.json` | 6 828 B |
| `boot.config` | 114 B |
| `Il2CppData/Metadata/global-metadata.dat` | 17 655 800 B |
| `Resources/unity default resources` | 1 632 004 B |

`global-metadata.dat` ma sygnaturę IL2CPP `0xFAB11BAF` i wersję metadanych 39. `ScriptingAssemblies.json` potwierdza m.in. zależności `Assembly-CSharp`, `Nebula.*`, Unity Addressables oraz Unity Resource Manager.

## 3. Skąd gra bierze adres miniatury i kolory

Listing sklepu dostarcza trzy niezależne informacje:

1. `resourceIdentifiers[type=graphics].key` — identyfikator właściwego `_asset.bundle`;
2. `additionalData.NebulaData.Snapshot` — nazwa snapshotu, z której powstaje adres `_preview.bundle`;
3. `additionalData.NebulaData.DefaultColors` — uporządkowana lista kolorów slotów.

W Beauty Clinic projekt korzysta ze sklepu przez endpoint `shopinventory/v1/shops/<shopId>/listings`. Dla analizowanego buildu pliki znajdują się pod bazą Addressables w rodzaju:

```text
https://msp2-content.mspcdns.com/blind/addressables/webgl/1764/
```

Przykład rozwiązywania danych:

```text
graphics key : msp2_ess_2023_girleyes_ecr_bundle
Snapshot     : msp2_ess_2023_girleyes_ecr
asset        : .../msp2_ess_2023_girleyes_ecr_asset.bundle
preview      : .../msp2_ess_2023_girleyes_ecr_preview.bundle
DefaultColors: kolejno C1, C2, C3, C4...
```

`Snapshot` ma pierwszeństwo przed mechaniczną zamianą `_asset` na `_preview`. Jest to istotne dla specjalnych pozycji, np. custom skin: część `graphics` może być `null`, a prawidłowy snapshot nazywa się `skincol_custom_preview.bundle`.

## 4. Rzeczywista zawartość `_preview.bundle`

Sprawdzono 82 unikalne, aktualne bundle Beauty Clinic, reprezentujące oczy, brwi, nosy, usta, szczęki, skórę, makijaże i dekoracje twarzy. Każdy z nich zawierał dokładnie:

- 1 × `AssetBundle`,
- 1 × `Sprite`,
- 1 × `Texture2D`.

Nie znaleziono w nich:

- `Mesh`,
- modelu/obiektu części twarzy,
- `Material`,
- `Camera`,
- `Light`,
- skryptu renderującego,
- zależnego asset bundla.

Sprite wskazuje na cały atlas. Zaobserwowane parametry importu to środek/pivot około `(0.5, 0.5)`, `pixelsPerUnit = 100`, filtrowanie bilinear i clamp. W korpusie wystąpiły dwa fizyczne formaty:

| Format | Liczba | Znaczenie |
|---|---:|---|
| `300×900` | 35 | legacy, trzy strony `300×300`, shader `ColourableTextureOLD` |
| `256×1024` | 47 | nowy, cztery strony `256×256`, shader `ColourableTexture` |

Build zawiera również shader dziewięciokolorowy obsługujący atlas pięciostronicowy, nawet jeśli nie wystąpił w pobranej próbce Beauty Clinic.

## 5. Klasy odpowiedzialne za snapshot w kliencie

### `Client.Shop.ShopItemRenderer`

Odpowiada za kafelek sklepu i jego cykl życia. Istotne pola/metody:

- pole `_itemSnapshot`,
- `RenderModel`,
- `OnSnapshotLoaded`,
- `OnColorsChanged`,
- `Reset`.

Renderer przekazuje dane przedmiotu i kolory do komponentu snapshotu. Sam nie tworzy kamery ani modelu dla `_preview`.

### `MSP2GameContentSnapshotUI`

Warstwa pośrednia między Addressables/loaderem a UI. Istotne pola:

- `assetLoader`,
- `snapshotController`,
- `colors`,
- `useMask`,
- `currentAssetKey`,
- `isDestoyed` (pisownia z metadanych).

Istotne metody:

- `Generate`,
- `SetRecMaskMaterial`,
- `SetAspectRatio`,
- `ShowMainTexture`,
- `ShowColourableTexture`,
- `ShouldUpdateMaterial`,
- `UpdateMaterial`,
- `OnColourableAssetLoaded`,
- `OnAssetLoaded`,
- `LoadFallBack`,
- `SetFromSprite`,
- `SetFromTexture`,
- `OnTextureUpdated`,
- `OnColorChanged`.

Rozdzielenie `ShowMainTexture`/`ShowColourableTexture` jest ważne: listing bez slotów koloru pokazuje stronę główną atlasu; listing kolorowalny używa masek i materiału MSP.

### `SnapshotController`

Wykonuje właściwą obsługę tekstury i materiału. Istotne pola:

- `SnapshotLoaded`,
- `totalColourableLayers`,
- `_mainTex`,
- `_useMaskUI`,
- `_itemSnapshotLoader`,
- `_colors`,
- `_imageRenderer`,
- `_maskId`,
- `_needUpdate`,
- `_itemMaterial`.

Istotne metody:

- `LoadSnapshot`,
- `OnImageLoaded`,
- `UpdateSnapshotImages`,
- `ForceUpdateColors`,
- `NeedToUpdate`,
- `UpdateSnapshotColors`,
- `Reset`.

### Pozostałe elementy łańcucha

- `Nebula.Core.UI.StyleableSnapshotUI`: `Generate`, `FitInContainer`, `SetAspectRatio`, `MoveUvsBaseOnSize`, `SetTexture`, `SetUVRectBasedOnTextureSize`;
- `Nebula.Core.UI.Styler.AssetSnapshot`: `Show`, `ShowBlind`, `LoadSnapshotInner`, `OnSnapshotLoadCompleted`;
- `SnapshotBase`: `LoadSnapshot`, `SetTexture`, `LoadFallbackImage`, `FitInContainer`;
- `Spine.Game.Rendering.ColourableItemUtility`: `COLOR_HASHES`, `DEFAULT_COLOR`, `SetMaterialColors`;
- transport danych: `HttpResponseDataTexture`, `HttpResponseDataAssetBundle`;
- stałe metadanych itemu: `AvatarContentConstants.PropertySnapshot`, `AvatarContentConstants.PropertyDefaultColors`.

## 6. Prefab kafelka i dopasowanie obrazu

Odtworzona hierarchia `GenericItemRenderer`:

```text
GenericItemRenderer
└─ ContentContainer
   ├─ Background
   ├─ ContentSnapshot (MSP2GameContentSnapshotUI)
   │  ├─ raw_image
   │  │  ├─ RectTransform
   │  │  ├─ AspectRatioFitter (AspectMode = FitInParent, ratio = 1)
   │  │  ├─ CanvasRenderer
   │  │  ├─ RawImage
   │  │  └─ SnapshotController
   │  └─ img_blocking_corners
   ├─ SnapshotContainer (With Padding)
   └─ SnapshotContainer (No Padding)
```

W projekcie odpowiednikiem jest kafelek 150×150, tło `#EAEAEA`, oryginalna ramka i maska rogów. Tekstura pozostaje w natywnej rozdzielczości 256 lub 300 i jest zmniejszana filtrem bilinear. Sztuczne wyostrzanie po upscale powoduje inne krawędzie niż w grze.

## 7. Dokładny układ atlasów i równania shaderów

### 7.1. Ważna różnica współrzędnych

Shader Unity czyta UV od dołu. Pillow/UnityPy zwraca obraz od góry. Dlatego „pierwsza” strona dla shadera jest ostatnią stroną na obrazie widzianym w Pythonie.

### 7.2. `MSP/ColourableTexture` — sześć kolorów, atlas 4-stronicowy

Kolejność stron od góry w Pillow:

```text
page 0 = stałe detale/linie
page 1 = maski C4, C5, C6 w kanałach R, G, B
page 2 = maski C1, C2, C3 w kanałach R, G, B
page 3 = główny snapshot/manekin
```

Odpowiednie próbki UV shadera:

```text
main    : uv.y * 0.25
mask123 : uv.y * 0.25 + 0.25
mask456 : uv.y * 0.25 + 0.50
detail  : uv.y * 0.25 + 0.75
```

Dla wag `m1...m6`, kolorów `C1...C6`, strony głównej `B` i premultiplikowanego detalu `D`:

```text
M = m1 + m2 + m3 + m4 + m5 + m6
K.rgb = m1*C1.rgb + ... + m6*C6.rgb
R = B * (1 - M) + vec4(K.rgb, M)
OUT = R * (1 - D.a) + D
```

Maski nie są nakładane sześcioma osobnymi operacjami alpha-over.

### 7.3. `MSP/ColourableTexture9Layers` — dziewięć kolorów, atlas 5-stronicowy

Kolejność od góry:

```text
page 0 = detail
page 1 = C7-C9
page 2 = C4-C6
page 3 = C1-C3
page 4 = main
```

Równanie jest takie samo, ale `M` i `K` obejmują dziewięć masek.

### 7.4. `MSP/ColourableTextureOLD` — sześć kolorów zakodowanych w RGB

Legacy atlas `300×900`:

```text
page 0 = detail
page 1 = zakodowana maska RGB
page 2 = main
```

Każdy kanał maski mieści dwa sloty. Dla wartości kanału `v`:

```text
low(v)  = v / 0.55,          gdy 0 < v <= 0.55; inaczej 0
high(v) = (v - 0.51) / 0.49, gdy v > 0.55; inaczej 0
```

Mapowanie:

| Kanał | low | high |
|---|---|---|
| R | C1 | C4 |
| G | C2 | C5 |
| B | C3 | C6 |

Shader wykonuje sześć uporządkowanych przejść:

```text
R0 = main
Ri = Ri-1 + (Ci - Ri-1) * (weight_i * Ci.a), i=1..6
R.rgb = R.rgb * (1-detail.a) + detail.rgb
```

Proste `R*C1 + G*C2 + B*C3` nie odtwarza tego formatu i gubi kolory C4-C6.

### 7.5. Brak slotów kolorów

Gdy `DefaultColors` jest puste, klient przechodzi przez `ShowMainTexture`. Należy wyświetlić dolną/ostatnią stronę atlasu, a nie próbować rozpoznawać „maskę” po jasności pikseli.

## 8. Poprawny własny system wyświetlania istniejących miniaturek

### Etap A — katalog i adres

1. Pobierz listing właściwego shop configu i płci.
2. Odczytaj `graphics`, `NebulaData.Snapshot` i `NebulaData.DefaultColors`.
3. Zbuduj URL `_preview.bundle` z pola `Snapshot`.
4. Zachowaj kolejność kolorów. Nie sortuj ich po wartości ani nazwie.

### Etap B — pobranie bez fizycznego rozbierania

1. Pobierz bundle jako `bytes` do RAM.
2. Otwórz UnityFS z bufora (`LoadFromMemory` w Unity; `UnityPy.load(bytes)` w implementacji Python).
3. Wyszukaj Sprite/Texture2D powiązane z kontenerem snapshotu.
4. Dekoduj teksturę do RGBA w pamięci.

Pliku nie trzeba zapisywać ani rozpakowywać do folderu. Zapis na dysku jest wyłącznie opcjonalnym cache gotowego PNG.

### Etap C — rozpoznanie formatu

1. Szerokość tekstury jest rozmiarem jednej kwadratowej strony.
2. Wysokość musi być całkowitą wielokrotnością szerokości.
3. `3 strony` → `ColourableTextureOLD`.
4. `4 strony` → `ColourableTexture`.
5. `5 stron` → `ColourableTexture9Layers`.
6. Bez kolorów → tylko main.
7. Nie zgaduj typu strony na podstawie ilości szarości, czerni lub chromy.

### Etap D — kolory i warstwy

1. Zamień `#RRGGBB` na wartości liniowo uporządkowane `C1...Cn`.
2. Użyj równania właściwego dla liczby stron.
3. Zachowaj premultiplied alpha dla detalu.
4. Zastosuj detail dopiero na końcu.
5. Ogranicz wynik do zakresu 0..1.

### Etap E — UI, tło i zapis

W Unity najwierniejsza droga to pozostawić atlas na GPU i użyć oryginalnego materiału MSP. W przeglądarce projekt piecze równoważny wynik do jednego PNG:

1. złóż atlas w RAM,
2. skomponuj premultiplied RGBA na `#EAEAEA`,
3. zapisz kwadratowy PNG 256×256 lub 300×300,
4. pokaż go jako `<img>` z `object-fit: contain`,
5. nałóż oryginalne tło, ramkę, clipping rogów i stan zaznaczenia,
6. przy zmianie koloru generuj wariant ponownie z tym samym bundle i nową listą kolorów.

Klucz cache musi obejmować co najmniej:

```text
snapshot URL/build + uporządkowane kolory + wersja renderera
```

## 9. Jak utworzyć nowy `_preview.bundle` dla własnego przedmiotu

To jest osobny, offline'owy etap. W `MSP2.data` znaleziono nazwy związane z generowaniem, m.in. `ShopPreviewGeneratorAsset`, `ShopPreviewGeneratorCameraSettingAsset`, `SpineAvatarShopItemPreviewGenerator` i `AvatarPreviewGenerator`. Ich obecność potwierdza narzędziowy generator, lecz dokładne wartości jego kamery i sceny nie są zapisane w pobranych `_preview.bundle`.

Minimalny zgodny proces produkcyjny:

1. Załaduj właściwy asset/model w kontrolowanej scenie Unity generatora.
2. Ustaw deterministyczną pozę i framing kategorii.
3. Renderuj na przezroczysty target 256×256 (nowszy format) albo 300×300 (legacy).
4. Wygeneruj osobno:
   - main — neutralny pełny snapshot,
   - maski kolorów — po trzy maski w RGB,
   - detail — stałe linie, cienie i highlighty w premultiplied alpha.
5. Dla nowego formatu sklej strony pionowo w kolejności opisanej w sekcji 7.
6. Importuj teksturę bez mipmap, z bilinear i clamp; Sprite obejmuje pełen atlas.
7. Zbuduj Addressable/AssetBundle pod kluczem zgodnym z `NebulaData.Snapshot`.
8. Umieść uporządkowane kolory startowe w `NebulaData.DefaultColors`.

### Kamera, światło i tło

- Kamera i światło służą tylko do przygotowania `main`/`detail` w generatorze offline.
- Gotowy `_preview.bundle` nie potrzebuje ich przy wyświetlaniu.
- Miniatury części twarzy używają neutralnego manekina już wypalonego w `main`.
- Tło kafelka nie jest renderowane kamerą do snapshotu — zapewnia je prefab/UI (`#EAEAEA` oraz ramki).
- Nie ma podstaw, aby podawać „dokładne” pozycje kamery lub intensywność światła: tych wartości nie zawiera `_preview.bundle`, a metadane buildu ujawniają nazwy klas, nie ich produkcyjne presety. Dla istniejących elementów wynik 1:1 daje użycie oficjalnego snapshotu, nie ponowne renderowanie assetu.

## 10. Błędy znalezione w dotychczasowym rendererze projektu

1. Strony były klasyfikowane heurystycznie jako body/mask/detail.
2. Grupy kolorów C1-C3 i C4-C6 były odwrócone dla atlasu 4-stronicowego.
3. Każda maska była nakładana osobnym PMA-over zamiast jednym równaniem shadera.
4. „Gęsty ciemny detail” był pomijany, mimo że shader zawsze stosuje stronę detalu.
5. Legacy `ColourableTextureOLD` nie dekodował slotów C4-C6.
6. Brakujące kolory były uzupełniane aktywną bielą zamiast pozostawiać slot nieaktywny.
7. Błąd `_preview.bundle` był ukrywany przez użycie przypadkowej tekstury z `_asset.bundle`.
8. `skincol_custom` trafiał do wspólnego identyfikatora `null`, co powodowało kolizję cache.

## 11. Wprowadzone poprawki

- `packages/unity_assets/runtime.py`
  - dodano dokładne odpowiedniki CPU trzech shaderów,
  - zastosowano stały układ stron i prawidłową kolejność kolorów,
  - usunięto heurystyki z aktywnej ścieżki renderowania,
  - listing bez kolorów korzysta z main,
  - nieznany/niepełny atlas zgłasza czytelny błąd.
- `server/services/asset_service.py`
  - renderer cache ma wersję 26,
  - usunięto niepoprawny fallback miniatury do `_asset.bundle`,
  - zachowano szczegół pierwotnego błędu.
- `packages/beauty/shopinventory.py`
  - cache-buster ustawiono na `beauty26`,
  - `skincol_custom` otrzymuje stabilny identyfikator ze `Snapshot`.

## 12. Walidacja

- 3 testy syntetyczne sprawdzają:
  - kolejność C1-C3/C4-C6,
  - detail nakładany po kolorowaniu,
  - dekodowanie drugiego slotu kanału w `ColourableTextureOLD`.
- Wszystkie 82 lokalne, prawdziwe bundle Beauty Clinic zostały odczytane i wyrenderowane: `82 OK, 0 błędów`.
- Sprawdzono wynikowy arkusz kontaktowy dla oczu, brwi, nosów, ust, szczęk, skóry i makijaży.

## 13. Granice pewności

Raport rozdziela fakty znalezione w danych od wniosków:

- zawartość bundli, układ stron, klasy, metody, prefab i równania shaderów pochodzą bezpośrednio z buildu i bundli;
- brak runtime'owej kamery/światła w `_preview` jest potwierdzony inwentarzem obiektów;
- wartości produkcyjnej kamery generatora nie są możliwe do odzyskania z gotowego `_preview.bundle` i nie zostały wymyślone;
- shader 9-warstwowy jest obecny w buildzie, ale nie wystąpił w sprawdzonej próbce 82 bundli Beauty Clinic.
