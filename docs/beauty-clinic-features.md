# Klinika Piękna (Beauty Clinic) w MSP2 — funkcje i działanie

Źródło: analiza `MSP2.data` (UnityWeb Brotli → `Il2CppData/Metadata/global-metadata.dat`), build `MSP2.data?v=9c164c83a8d8`.

Dokument opisuje **co robi każda funkcja** i jak działa w logice gry. UI jest w osobnym pliku: `beauty-clinic-ui.md`.

---

## 1. Czym jest Beauty Clinic w MSP2

W MSP2 klinika piękna to nie osobna stara „Klinika Piękna” z MSP1, tylko **moduł Avatar Customizer** osadzony w sklepie:

- sklep ubrań (`ClothesShop`) — zakładka / przełączenie Beauty,
- dressing room,
- avatar creator (tworzenie postaci),
- częściowo campaign wardrobe.

Rdzeń: namespace / folder `AvatarCustomizer` + przełącznik `BeautyClinicSwitchController`.

Gracz kupuje i zakłada **części twarzy / makijaż / skórę / paznokcie**, a przy wspieranych itemach dodatkowo **reguluje kształt suwakami** (size / angle / spacing).

---

## 2. Wejście do kliniki — przełączanie kontekstu sklepu

### `BeautyClinicSwitchController`
Kontroler w `ClothesShop`, który przełącza sklep z ubrań na beauty (i odwrotnie).

### `SetupBeautyClinicSwitchController`
Inicjalizacja kontrolera (podpięcie UI, configów, eventów).

### `SwitchToBeautyClinic`
Akcja: przejdź do trybu kliniki piękna (załaduj beauty shop config zamiast clothes).

### `OnClickedBeautyClinicButton` / `BeautyClinicButton`
Klik przycisku kliniki → wywołanie przełączenia.

### `OnClickedBeautyTab` / `ClickedBeautyTab` / `SetBeautyTabActive`
Obsługa zakładki Beauty: aktywacja wizualna i logiczna (`beautyTabActive`).

### Configi sklepu (osobne ID per płeć i kontekst)

| Identyfikator | Rola |
|---|---|
| `BeautyClinicShopConfigName` | nazwa/config Addressable sklepu beauty |
| `GenderSpecificBeautyClinicInClothesShopConfigId` | beauty w sklepie ubrań — girl/boy |
| `GenderSpecificBeautyClinicInDressingRoomConfigId` | beauty w dressing room — girl/boy |

Bez tego gra nie wie, który katalog itemów beauty załadować dla danej płci.

### `OwnedBeautyConfig` / `UnownedBeautyConfig`
Dwa widoki / źródła danych listy:

- **Owned** — rzeczy już posiadane (garderoba beauty),
- **Unowned** — rzeczy do kupienia.

### `AllBeauty` / `CategoryTagAllBeauty`
Filtr „wszystkie kategorie urody” (zbiorczy przegląd).

### `IsClothesOrBeautyItem`
Helper: czy dany item należy do toru ubrań albo beauty (wspólna logika sklepu).

---

## 3. Katalog kategorii beauty (co można kupić / zakładać)

Każda kategoria ma tag `CategoryTag*` używany przez przeglądarkę sklepu (`Browser` / shop categories).

| Tag | Funkcja |
|---|---|
| `CategoryTagEyes` | oczy (shape / zestaw oczu) |
| `CategoryTagEyeBrows` | brwi |
| `CategoryTagNose` | nos |
| `CategoryTagMouth` | usta |
| `CategoryTagJaw` | szczęka / dolna część twarzy |
| `CategoryTagSkinColor` | kolor skóry |
| `CategoryTagComplexion` | cera / „complexion” (osobny typ od skóry) |
| `CategoryTagMakeUp` | makijaż |
| `CategoryTagFaceparts` | zbiorcza kategoria części twarzy |
| `CategoryTagAdjustableFaceparts` | części twarzy **z suwakami** |
| `CategoryTagHair` | włosy (w flow beauty / customizer też) |
| `CategoryTagNailColor` | kolor paznokci |
| `CategoryTagAllBeauty` | wszystkie beauty |

### Typy itemów (`Type*`)
Mapowanie typu contentu na slot awatara:

- `TypeEyes`, `TypeBrows`, `TypeNose`, `TypeMouth`, `TypeJaw`
- `TypeMakeup`, `TypeComplexion`, `TypeHair`
- `TypeFaceAccessory`, `TypeFaceDecal`, `TypeFacePiercing`, `TypeFacialHair`

### Relacje equip na awatarze (`MspAvatar*ItemRelation`)
Po zakupie/wyborze item trafia do modelu awatara przez relację:

- `MspAvatarEyesItemRelation` (+ `IMspAvatarEyesItem`, `SimpleMspAvatarEyesItem`)
- `MspAvatarBrowsItemRelation`
- `MspAvatarNoseItemRelation`
- `MspAvatarMouthItemRelation`
- `MspAvatarJawItemRelation`
- `MspAvatarHairItemRelation`
- `MspAvatarSkinColorItemRelation` (+ `IMspAvatarSkinColorItem`, `SimpleMspAvatarSkinColorItem`)
- `MspAvatarNailColorItemRelation` (+ `IMspAvatarNailColorItem`)

**Działanie:** wybór w sklepie → update relacji → Spine/avatar preview odświeża wygląd.

### Helpery typu itemu
`IsEyes`, `IsEyeBrows`, `IsNose`, `IsMouth`, `IsJaw`, `IsSkinColor`, `IsNailColor` — szybkie sprawdzenie kategorii przy renderze, filtrach i adjustmentach.

---

## 4. Kolor skóry — osobna, ważna mechanika

Skóra nie jest „tylko kolorem w pickerze”: to item/relacja + aplikacja na sloty Spine.

| Funkcja | Działanie |
|---|---|
| `SkinColor` / `SkinColors` | aktualny kolor / lista dostępnych |
| `SkinColorItem` / `SetSkinColorItem` | ustawienie itemu koloru skóry |
| `UpdateSkinColor` | przełożenie na awatar |
| `OnSkinColorChanged` / `SkinColorChanged` | event po zmianie |
| `SerializeSkinColor` / `DeserializeSkinColor` | zapis/odczyt stanu |
| `ColorAllSkinColorSlots` | pokoloruj wszystkie sloty skóry |
| `ColorAttachmentsForSkinColorSlots` | koloryzacja attachmentów powiązanych ze skórą |
| `TryApplyFirstAvailableSkinColor` | fallback: pierwszy dostępny kolor, gdy brak wybranego |
| `SkinColorBackupPreview` | podgląd z backupem (np. przed zakupem / anulowaniem) |
| `SkinColorDefault` | domyślny kolor |
| `isSkinColorDirty` | flaga „trzeba odświeżyć” |
| `FocusOnSkinColorId` | kamera/preview skupia się na skórze |
| `CategoryTagSkinColor` | filtr sklepu |

**AvatarProperty:** `AvatarPropertySkinColor`.

---

## 5. Complexion i makijaż

### Complexion
- `CategoryTagComplexion`, `TypeComplexion`, `Complexion`
- `AddRandomComplexion` — losowanie cery (np. avatar creator / randomizer)

To osobna warstwa od `SkinColor` (cera ≠ odcień skóry).

### MakeUp
- `CategoryTagMakeUp`, `TypeMakeup`, `MakeUp`
- `FocusOnMakeUpId` — fokus kamery na makijaż

---

## 6. Face Adjustments — suwaki kształtu twarzy

Subsystem: `AvatarCustomizer.FaceAdjustments`.

### Kiedy działa
Item / kontekst musi mieć `SupportsFaceAdjustment == true`.  
Wtedy widać przycisk (`ShouldShowFacePartAdjustmentButton`, `UpdateFaceAdjustmentButton`).

### Otwarcie panelu
- `OpenFaceAdjustment` / `OpenFaceAdjustmentPopup`
- `OpenFaceAdjustments` / `OpenFaceAdjustmentsPanel` / `OpenFaceAdjustmentsPopup`
- eventy: `OnClickedFaceAdjustmentsButton`, `ClickedFaceAdjustmentButton`, `FaceAdjustmentClicked`, `OnFaceAdjustmentButtonClicked`

### Kontrolery i okna
| Element | Rola |
|---|---|
| `FaceAdjustmentWindow` / `FaceAdjustmentWindowV2` | UI okna suwaków (V2 = nowsza wersja) |
| `FaceAdjustmentController` / `…Base` | logika ustawiania wartości na awatarze |
| `FaceAdjustmentControllerAvatarCreator` | wariant dla tworzenia postaci |
| `FaceAdjustmentSliderRenderer` | render jednego suwaka |
| `FaceAdjustmentLivePreviewController` | live preview w sklepie podczas kręcenia suwakiem |
| `FacePartsAdjuster` | zarządza listą regulowanych części |
| `CampaignWardrobeFaceAdjustmentsController` | to samo w campaign wardrobe |
| `ClothesShopContainingLayout` | layout sklepu zawierający panel adjustmentów |

### Lifecycle UI
- `OnFaceAdjustmentLoaded` / `OnFaceAdjustmentWindowLoaded`
- `OnFaceAdjustmentUiClosed`
- `isFaceAdjustmentOpen`
- `ItemSelectedForFaceAdjustment` — wybrany item pod suwaki
- `SetFaceAdjustmentContainer` / `FaceAdjustmentContainer`
- `SetupFaceAdjustmentsLiveContext` — podpięcie live preview

### Adjustable faceparts
- `AdjustableFaceparts` — aktualny zestaw regulowanych części
- `SetAdjustableFaceParts` / `UpdateAdjustableFaceParts`
- `AdjustableFacepartsChanged` (event add/remove)
- `CategoryTagAdjustableFaceparts`
- `FocusOnAdjustableFacepartsId`

---

## 7. Parametry regulacji (co dokładnie kręcą suwaki)

Właściwości awatara (`AvatarProperty*` + min/max):

### Oczy
| Property | Zakres |
|---|---|
| `EyesSize` | `EyesSizeMin` … `EyesSizeMax` |
| `EyesAngle` | osobno L/R: `EyesAngleLeftMin/Max`, `EyesAngleRightMin/Max` |
| `EyesSpacing` | osobno L/R: `EyesSpacingLeftMin/Max`, `EyesSpacingRightMin/Max` |

### Nos
- `NoseSize` → `NoseSizeMin` / `NoseSizeMax`
- `AvatarPropertyNoseSize`

### Usta
- `MouthSize` → `MouthSizeMin` / `MouthSizeMax`
- `AvatarPropertyMouthSize`

### Inne AvatarProperty
- `AvatarPropertySkinColor`
- `AvatarPropertyNailColor`
- `AvatarPropertyEyesAngle` / `EyesSize` / `EyesSpacing`

**Działanie:** suwak zmienia float w modelu → controller aplikuje na kości/attachmenty Spine → preview odświeża klatkę.

---

## 8. Kamera i fokus podglądu

Namespace: `AvatarCustomizer.PreviewCamera`.

| Element | Rola |
|---|---|
| `PreviewCameraController` | sterowanie kamerą customizera |
| `PreviewCameraFocusPoints` | punkty fokusów (oczy, nos, usta…) |
| `AvatarCustomizerCameraController` / `…Config` | kamera awatara + konfiguracja |
| `SpineAvatarPreview` | render Spine podglądu |
| `SetupPreviewCamera` | init |

### Focus ID (przy wyborze kategorii / adjustment)
Beauty-related:

- `FocusOnFace`, `FocusOnFacepartsId`
- `FocusOnEyesId`, `FocusOnEyebrowsId`
- `FocusOnNoseId`, `FocusOnMouthId`
- `FocusOnSkinColorId`, `FocusOnMakeUpId`
- `FocusOnAdjustableFacepartsId`
- `FocusOnHair` / `FocusOnHairId`

Clothes (dla porównania, ten sam system kamery):  
`FocusOnTopId`, `FocusOnBottomId`, `FocusOnDressId`, `FocusOnShoesId`, `FocusOnJacketId`, `FocusOnSkirtId`, `FocusOnTattooId`, `FocusOnBody`, …

**Działanie:** zmiana kategorii → kamera jedzie do punktu focus → gracz lepiej widzi edytowaną część.

---

## 9. Joker Panel (panel szczegółów itemu)

Wspólny wzorzec sklepów MSP2: po wyborze itemu otwiera się **Joker Panel** (kolory, kup, info).

Beauty korzysta z:

- `JokerPanelBase`, `JokerPanelView`, `JokerPanelWithAvatar`
- `ClothesShopJokerPanel` — wariant sklepu ubrań/beauty
- `AvatarCreatorJokerPanel` — wariant creators
- `CloseJokerPanel`, `OpenJokerPanel`, `LoadJokerPanel`
- `HasJokerPanel` / `AvatarItemHasJokerPanel`
- `OnItemSwitchedWhileJokerPanelIsOpen`
- `TargetJokerPanelColorLayers` — warstwy kolorów w panelu

Dla beauty: wybór oczu/makijażu → joker panel (kolory jeśli item kolorowalny) → buy / equip.

Dodatkowo: `SkinColorBackupPreview` chroni wygląd przy eksperymentach z kolorem skóry.

---

## 10. Avatar Creator vs sklep vs dressing room

| Kontekst | Specyfika beauty |
|---|---|
| **Clothes Shop** | `BeautyClinicSwitchController`, beauty tab, `GenderSpecificBeautyClinicInClothesShopConfigId`, `CurrentAvatarCustomizationController` |
| **Dressing Room** | `GenderSpecificBeautyClinicInDressingRoomConfigId`, face adjustments w garderobie |
| **Avatar Creator** | `AvatarCreatorShopController`, `FaceAdjustmentControllerAvatarCreator`, `AvatarCreatorJokerPanel`, `GenderedAvatarRandomizer`, `AddRandomComplexion` |
| **Campaign Wardrobe** | `CampaignWardrobeFaceAdjustmentsController` |

Wspólna baza: `AvatarCustomizationControllerBase`.

---

## 11. Questy / ekonomia powiązana z beauty

Daily questy:

- `RandomDailyBuyBeauty` — kup coś z beauty,
- `RandomDailyBuyVipBeauty` — kup VIP beauty.

To potwierdza, że beauty ma osobny tor zakupowy (w tym VIP).

---

## 12. Podsumowanie przepływu (end-to-end)

1. Gracz otwiera sklep / dressing room / creator.  
2. Klik Beauty (`SwitchToBeautyClinic` / beauty tab) → ładuje się gender-specific beauty shop config.  
3. Filtr kategorii (`CategoryTagEyes`, `MakeUp`, `SkinColor`, …) albo `AllBeauty`.  
4. Lista owned / unowned (`OwnedBeautyConfig` / `UnownedBeautyConfig`).  
5. Wybór itemu → equip przez `MspAvatar*ItemRelation` → Spine preview.  
6. Opcjonalnie Joker Panel (kolory / kupno).  
7. Jeśli `SupportsFaceAdjustment` → przycisk suwaków → `FaceAdjustmentWindow(V2)`.  
8. Suwaki zmieniają `EyesSize/Angle/Spacing`, `NoseSize`, `MouthSize` w limitach min/max.  
9. Kamera fokusuje część (`FocusOnEyesId` itd.).  
10. Live preview (`FaceAdjustmentLivePreviewController`) + backup skóry przy potrzebie.  
11. Zamknięcie panelu / zapis stanu awatara (serialize skin/nail/face props).

---

## 13. Mapowanie nazw (MSP2 ↔ potocznie PL)

| W kodzie | Po polsku (potocznie) |
|---|---|
| Beauty Clinic | Klinika piękna / Uroda |
| SkinColor | Kolor skóry |
| Complexion | Cera |
| MakeUp | Makijaż |
| Face Adjustments | Regulacja twarzy / suwaki |
| Faceparts | Części twarzy |
| NailColor | Kolor paznokci |
| Joker Panel | Panel itemu (kolory/kup) |
| Owned / Unowned | Posiadane / Do kupienia |

---

*Dokument 1/2. UI szczegółowo: `beauty-clinic-ui.md`.*
