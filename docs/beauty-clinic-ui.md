# Klinika Piękna (Beauty Clinic) — UI według MSP2.data

Źródło: identyfikatory UI / layout / eventów z `global-metadata.dat` w `MSP2.data` (`v=9c164c83a8d8`).

To nie jest zrzut tekstur — to **mapa kontrolek i ekranów**, jak gra je nazywa w kodzie. Opisane „ostrożnie”: tylko to, co wynika z metadanych (nazwy pól, eventów, okien, fokusów), bez wymyślania wyglądu pikseli.

Powiązane: `beauty-clinic-features.md` (działanie funkcji).

---

## 1. Główne powierzchnie UI (gdzie widać beauty)

Beauty nie ma jednego izolowanego „levela”. UI jest wpinane w:

1. **Clothes Shop** — zakładka / switch Beauty  
2. **Dressing Room** — ten sam customizer, inny shop config  
3. **Avatar Creator** — tworzenie postaci + suwaki + joker panel  
4. **Campaign Wardrobe** — face adjustments w kampanii  

Wspólny silnik UI: `AvatarCustomizer` (+ `FaceAdjustments`, `PreviewCamera`, `JokerPanels`).

---

## 2. Clothes Shop — przełącznik Beauty

### Kontroler
- `BeautyClinicSwitchController` (`Assets/ClothesShop/Scripts/…`)
- pole: `beautyClinicSwitchController`
- setup: `SetupBeautyClinicSwitchController`

### Przycisk wejścia do kliniki
- `BeautyClinicButton`
- event: `OnClickedBeautyClinicButton`
- akcja: `SwitchToBeautyClinic`

### Zakładka Beauty (tab)
Z metadanych widać **4 stany/elementy** zakładki:

| Identyfikator | Rola UI |
|---|---|
| `beautyTabBtn` | przycisk zakładki Beauty |
| `beautyTabContainer` | kontener zakładki |
| `beautyTabActive` | stan / wizualizacja aktywna |
| `beautyTabInactive` | stan / wizualizacja nieaktywna |

Eventy / API:

- `OnClickedBeautyTab`
- `ClickedBeautyTab`
- `SetBeautyTabActive`

**Ostrożny wniosek UI:** w sklepie ubrań jest przełącznik (przycisk kliniki i/lub tab Beauty) z wyraźnym stanem active/inactive — nie jest to tylko zmiana listy w tle.

### Layout zawierający sklep + adjustments
- `ClothesShopContainingLayout` — layout sklepu, w którym mieszczą się face adjustments (panel nie jest „luźnym popupem bez kontekstu sklepu”).

### Aktualny kontroler customizacji w sklepie
- `CurrentAvatarCustomizationController`
- baza: `AvatarCustomizationControllerBase`

---

## 3. Konfiguracja sklepu Beauty w UI (co ładuje przeglądarkę)

UI sklepu beauty jest napędzane configiem (Addressable / shop config name):

- `BeautyClinicShopConfigName` (getter/setter w backing field)
- `GenderSpecificBeautyClinicInClothesShopConfigId`
- `GenderSpecificBeautyClinicInDressingRoomConfigId`

**Ostrożny wniosek:** ten sam UI browsera sklepu, inne ID katalogu zależnie od:

- płci (girl/boy),
- miejsca (clothes shop vs dressing room).

### Widoki listy
- `OwnedBeautyConfig` — UI listy posiadanych
- `UnownedBeautyConfig` — UI listy do kupienia
- `AllBeauty` / `CategoryTagAllBeauty` — filtr „wszystko uroda”

---

## 4. Pasek / lista kategorii (Category tags w UI)

Tagi używane przez browser kategorii sklepu. Dla beauty UI filtruje m.in.:

| Tag UI/katalogu | Etykieta funkcjonalna |
|---|---|
| `CategoryTagEyes` | Oczy |
| `CategoryTagEyeBrows` | Brwi |
| `CategoryTagNose` | Nos |
| `CategoryTagMouth` | Usta |
| `CategoryTagJaw` | Szczęka |
| `CategoryTagSkinColor` | Kolor skóry |
| `CategoryTagComplexion` | Cera |
| `CategoryTagMakeUp` | Makijaż |
| `CategoryTagFaceparts` | Części twarzy |
| `CategoryTagAdjustableFaceparts` | Części z regulacją |
| `CategoryTagHair` | Włosy |
| `CategoryTagNailColor` | Paznokcie |
| `CategoryTagAllBeauty` | Wszystkie beauty |

Pola browsera wskazują aktywny filtr:

- `_currentCategoryTag`
- `_wantedCategoryTag`

**Ostrożny wniosek UI:** klasyczny shop browser MSP2 — kategorie jako chipy/ikony + lista itemów, nie osobny ekran na każdą kategorię.

---

## 5. Przycisk i kontener Face Part Adjustment

Na głównym UI customizera / sklepu beauty:

| Identyfikator | Rola |
|---|---|
| `facePartAdjustmentButton` | przycisk otwierający regulację części twarzy |
| `facePartAdjustmentButtonContainer` | kontener przycisku (pokazywany/ukrywany) |
| `ShouldShowFacePartAdjustmentButton` | logika widoczności |
| `UpdateFaceAdjustmentButton` | odświeżenie stanu przycisku |
| `SupportsFaceAdjustment` | czy aktualny kontekst/item wspiera suwaki |
| `onFaceAdjustmentButton` | callback przycisku |

Eventy kliknięcia:

- `OnClickedFaceAdjustmentsButton`
- `ClickedFaceAdjustmentButton`
- `FaceAdjustmentButtonClicked`
- `FaceAdjustmentClicked`
- `OnFaceAdjustmentButtonClicked`

**Ostrożny wniosek:** przycisk adjustment **nie zawsze widoczny** — kontener + `ShouldShow…` sterują pojawianiem się dopiero gdy ma sens (np. wybrany adjustable facepart).

---

## 6. Okno Face Adjustment (panel suwaków)

### Okna
- `FaceAdjustmentWindow`
- `FaceAdjustmentWindowV2` ← nowsza wersja UI

### Kontenery / stan
- `FaceAdjustmentContainer` / `SetFaceAdjustmentContainer`
- `isFaceAdjustmentOpen`
- `ItemSelectedForFaceAdjustment`

### Otwarcie (kilka nazw API = ten sam zamiar UI)
- `OpenFaceAdjustment`
- `OpenFaceAdjustmentPopup`
- `OpenFaceAdjustments`
- `OpenFaceAdjustmentsPanel`
- `OpenFaceAdjustmentsPopup`

### Lifecycle eventów UI
- `OnFaceAdjustmentLoaded`
- `OnFaceAdjustmentWindowLoaded`
- `OnFaceAdjustmentUiClosed`

### Kontrolery UI
- `FaceAdjustmentController`
- `FaceAdjustmentControllerBase`
- `FaceAdjustmentControllerAvatarCreator` (creator)
- `FaceAdjustmentSliderRenderer` — **jeden wiersz/suwak** w liście
- `FaceAdjustmentLivePreviewController` — podgląd na żywo podczas drag suwaka
- `FacePartsAdjuster` — które części są w panelu
- `CampaignWardrobeFaceAdjustmentsController` — ten sam panel w kampanii
- `SetupFaceAdjustmentsLiveContext` — podpięcie live preview do kontekstu sklepu

### Co renderują suwaki (z nazw property, nie z layout XML)
Każdy slider dotyczy jednej property z min/max:

- oczy: rozmiar, kąt L/R, rozstaw L/R  
- nos: rozmiar  
- usta: rozmiar  

UI suwaka korzysta ze wspólnych wzorców Unity (`Slider`, `OnSliderValueChanged`, `SetSliderValueFromDrag` / `FromClick`) oraz dedykowanego `FaceAdjustmentSliderRenderer` / `AdjustmentSliderRenderer`.

**Ostrożny wniosek wyglądu:** panel = lista sliderów (nie color picker na tym poziomie) + podgląd awatara; V2 sugeruje przebudowę layoutu względem V1.

---

## 7. Podgląd awatara i kamera (prawa/centralna część UI)

### Preview
- `SpineAvatarPreview` (+ `SpineAvatarPreviewWithOldCamera` = legacy)
- `SpineAvatarPreviewEvent`

### Kamera customizera
- `PreviewCamera`
- `PreviewCameraController`
- `PreviewCameraFocusPoints`
- `AvatarCustomizerCamera`
- `AvatarCustomizerCameraController`
- `AvatarCustomizerCameraConfig`
- `SetupPreviewCamera`
- `EnableDefaultLayerOnPreviewCamera`
- `backgroundPreviewCamera`

### Punkty fokusów (kamera „dojeżdża” do części)
Beauty:

- `FocusOnFace`
- `FocusOnFacepartsId`
- `FocusOnEyesId`
- `FocusOnEyebrowsId`
- `FocusOnNoseId`
- `FocusOnMouthId`
- `FocusOnSkinColorId`
- `FocusOnMakeUpId`
- `FocusOnAdjustableFacepartsId`
- `FocusOnHair` / `FocusOnHairId`

**Ostrożny wniosek UI:** zmiana kategorii / otwarcie adjustmentów zmienia **kadrowanie podglądu**, nie tylko listę itemów.

---

## 8. Joker Panel (panel szczegółów po wyborze itemu)

Wspólny komponent sklepu, używany też w beauty:

### Baza
- `JokerPanelBase`
- `JokerPanelView`
- `JokerPanelWithAvatar` — panel z awatarem
- `JokerPanelControllerBase`
- `JokerPanelContainer` / `JokerPanelContainerID`
- `JokerPanelType`, `JokerPanelAddressableKey`, `JokerPanelResourceId`

### Warianty kontekstu
- `ClothesShopJokerPanel` — sklep ubrań / beauty
- `AvatarCreatorJokerPanel` — creator
- `CloseJokerPanel` (+ `_closeJokerPanelButton`)
- `OpenJokerPanel` / `LoadJokerPanel` / `LoadJokerPanelLoadable`
- `HideJokerPanel` / `CreateJokerPanel`
- `UpdateJokerPanelView`
- `SetJokerPanel` / `SetJokerPanelTransform`

### Eventy UI
- `OnJokerPanelCreated` / `OnJokerPanelReady` / `OnJokerPanelUpdated`
- `OnJokerPanelLoadableLoaded`
- `OnCloseJokerPanelClicked`
- `OnItemSwitchedWhileJokerPanelIsOpen`
- `ButtonBuyJokerPanel`
- `HasJokerPanel` / `AvatarItemHasJokerPanel`
- `_itemTypesWithoutJokerPanel` — typy bez panelu

### Kolory w panelu
- `TargetJokerPanelColorLayers` — warstwy kolorów (jeśli item kolorowalny)

### Specjalnie przy skórze
- `SkinColorBackupPreview` — UI/logika podglądu z backupem koloru skóry (żeby anulowanie / przełączanie nie gubiło poprzedniego stanu)

**Ostrożny wniosek UI:** typowy MSP2 shop pattern: lista → wybór kafla → boczny/dolny joker panel (avatar + buy + ewentualne warstwy kolorów).

---

## 9. Avatar Creator — różnice UI

Dodatkowe elementy (obok beauty/face adjustments):

- `AvatarCreatorController`
- `AvatarCreatorShopController`
- `AvatarCreatorSceneContext`
- `AvatarCreatorItemRenderer` / `AvatarCreatorItemRendererFactory`
- `AvatarCreatorJokerPanel`
- `TryShowOkButtonOnAvatarCreator` / `TryHideOkButtonOnAvatarCreator`
- `HandleOpenAvatarCreator` / `HandleCloseAvatarCreator`
- `ResetAvatarCreatorToGenderSelection`
- `PlayAvatarCustomizationDoneAnimation`
- `GenderedAvatarRandomizer` (+ `AddRandomComplexion`)

Face adjustments w creatorze: `FaceAdjustmentControllerAvatarCreator`.

**Ostrożny wniosek:** Creator = beauty shop + OK/cancel flow + randomizer + animacja zakończenia, nie sam przegląd katalogu.

---

## 10. Szkic układu ekranu (z nazw kontrolek, nie z mockupu)

```
┌─────────────────────────────────────────────────────────────┐
│  Clothes Shop / Dressing Room / Avatar Creator              │
│  […tabs…]  beautyTabBtn (active/inactive)  BeautyClinicButton │
├──────────────────────────┬──────────────────────────────────┤
│ KATEGORIE                │  PREVIEW                         │
│ CategoryTagEyes/…        │  SpineAvatarPreview              │
│ CategoryTagMakeUp        │  PreviewCamera + FocusPoints     │
│ CategoryTagSkinColor …   │                                  │
│ CategoryTagAllBeauty     │                                  │
├──────────────────────────┤                                  │
│ LISTA ITEMÓW             │                                  │
│ OwnedBeauty / Unowned    │                                  │
│ (shop browser cells)     │                                  │
├──────────────────────────┴──────────────────────────────────┤
│ facePartAdjustmentButtonContainer                           │
│   [facePartAdjustmentButton]  → otwiera FaceAdjustment*     │
├─────────────────────────────────────────────────────────────┤
│ JokerPanel (opcjonalnie po wyborze itemu)                   │
│   JokerPanelWithAvatar | ColorLayers | ButtonBuy            │
└─────────────────────────────────────────────────────────────┘

Overlay / panel:
┌──────────────────────────────┐
│ FaceAdjustmentWindow(V2)     │
│  FaceAdjustmentSliderRenderer│
│  × N (EyesSize, NoseSize…)   │
│  live preview sync           │
└──────────────────────────────┘
```

---

## 11. Mapa eventów UI (klik → skutek)

| Interakcja użytkownika | Identyfikatory z data | Skutek UI |
|---|---|---|
| Klik kliniki / beauty | `OnClickedBeautyClinicButton`, `SwitchToBeautyClinic` | przełączenie sklepu na beauty config |
| Klik zakładki beauty | `OnClickedBeautyTab`, `SetBeautyTabActive` | `beautyTabActive` / inactive |
| Wybór kategorii | `_currentCategoryTag` / `CategoryTag*` | filtr listy + często `FocusOn*Id` |
| Wybór itemu | shop renderer + relacje avatar | update preview; może otworzyć Joker Panel |
| Kup / kolory | `ButtonBuyJokerPanel`, `TargetJokerPanelColorLayers` | zakup / recolor w panelu |
| Klik suwaków twarzy | `OnClickedFaceAdjustmentsButton`… | `OpenFaceAdjustment*` |
| Drag suwaka | `FaceAdjustmentSliderRenderer`, `OnSliderValueChanged` | live preview + zmiana property |
| Zamknięcie suwaków | `OnFaceAdjustmentUiClosed` | `isFaceAdjustmentOpen = false` |
| Zamknięcie jokera | `OnCloseJokerPanelClicked`, `CloseJokerPanel` | schowanie panelu |

---

## 12. Czego UI **nie** da się z samego `.data` (świadomie)

Z metadanych **nie wynika** m.in.:

- dokładne kolory, fonty, rozmiary kafli,
- czy joker panel jest z prawej czy na dole na mobile,
- kolejność wizualna ikon kategorii,
- teksty lokalizacji PL („Klinika piękna” vs „Beauty”) — to siedzi w locale/asset bundles, nie w samych nazwach C#.

Da się natomiast pewnie powiedzieć: **jakie kontrolki istnieją, kiedy się pokazują i jak są spięte eventami**.

---

## 13. Checklist kontrolki beauty (do implementacji / odtworzenia)

**Shop shell**

- [ ] `beautyTabBtn` + active/inactive  
- [ ] `BeautyClinicButton`  
- [ ] `BeautyClinicSwitchController`  
- [ ] owned / unowned beauty lists  
- [ ] category tags beauty  

**Preview**

- [ ] `SpineAvatarPreview`  
- [ ] `PreviewCameraFocusPoints` + FocusOn* beauty  

**Adjustment**

- [ ] `facePartAdjustmentButton` (+ container, show/hide)  
- [ ] `FaceAdjustmentWindowV2`  
- [ ] `FaceAdjustmentSliderRenderer` × property  
- [ ] `FaceAdjustmentLivePreviewController`  

**Item detail**

- [ ] `ClothesShopJokerPanel` / `AvatarCreatorJokerPanel`  
- [ ] buy + color layers  
- [ ] `SkinColorBackupPreview`  

**Konteksty**

- [ ] clothes shop gender beauty config  
- [ ] dressing room gender beauty config  
- [ ] avatar creator face adjustment controller  

---

*Dokument 2/2. Funkcje i mechaniki: `beauty-clinic-features.md`.*
