# Atuty i efekty poziomów: przewodnik dla programisty

Dla kogoś, kto zna podstawy JavaScriptu, a nie zna Foundry. Po lekturze dodasz sam nowy atut, efekt poziomu
archetypu, typu albo plemienia, a gdy trzeba, nowy rodzaj efektu.

Autor treści (bez programowania) ma swoją instrukcję w [CONTRIBUTING.md](../CONTRIBUTING.md). Tu jest to, co dzieje
się pod spodem.

## Słowniczek

- **Item** to przedmiot w Foundry: broń, atut, archetyp, typ, plemię. Postać (aktor) ma listę takich przedmiotów.
- **Kompendium** to paczka gotowych przedmiotów, z której gracz przeciąga je na postać.
- **Efekt** to jedna linijka działania atutu, np. „+1 Pancerza” albo „+1 kość do ataku”. Atut może mieć ich kilka.
- **Rodzaj efektu** mówi, co efekt robi (`pula`, `statystyka`, `bron`, `zamiana`…), a **cel** mówi, czego dotyczy
  (`pancerz`, `atak`, `walkaWrecz`…).
- **Okno rzutu** to okienko przed rzutem z listą kości. Gracz może tam zaznaczać i odznaczać pozycje.

## Droga atutu od pliku do rzutu

1. **Plik treści** `content/atuty/<nazwa>.md`: nagłówek YAML z polem `efekty` i opis. Archetypy są
   w `content/archetypy/<archetyp>/`, plemiona w `content/plemiona/`.
2. **Budowanie** `npm run build-packs` (`tools/build-packs.mjs`): czyta pliki, sprawdza je i robi z nich kompendia.
   Efekty sprawdza funkcja `sprawdzEfekty` (`tools/pola.mjs`). Błąd jest po polsku i podaje plik i pozycję, a przy błędzie nic się
   nie buduje.
3. **Model danych** `module/data/items.mjs`: funkcja `efekty()` opisuje pola jednego efektu. Ten sam schemat mają
   atut (`CechaData`), zdolność (`ZdolnoscData` i każdy poziom archetypu albo typu), plemię i efekt czasowy (`EfektData`). Foundry odrzuca pola spoza schematu, więc nowe pole efektu trzeba tu
   dopisać.
4. **Zbieranie na postaci** `module/data/actor.mjs`, metoda `prepareDerivedData`: Foundry woła ją przy każdej zmianie
   postaci. Zbiera efekty z przedmiotów na postaci do jednej listy `system.atuty`:
   funkcja `efektyAtutow` bierze atuty, zdolności, plemię i efekty czasowe, a pomija wyłączone na karcie.
   Archetyp i typ same niczego nie liczą. Zawierają zdolności, a `module/postac/rozwoj.mjs` (`uzgodnijZdolnosci`)
   dodaje na kartę osobny przedmiot „zdolnosc” za każdy osiągnięty poziom i usuwa go, gdy poziom spadnie albo archetyp
   zniknie. Zmiana w zdolności zapisuje się też w archetypie albo typie.
5. **Liczenie** `module/rules/atuty.mjs`: czyste funkcje (bez Foundry, łatwe do testów), które z listy efektów robią
   premie: `premieStatystyk`, `wierszePuliZAtutow`, `zamianyAtrybutu`, `wierszeBroniZAtutow` i inne.
6. **Użycie**:
   - statystyki na karcie: `module/rules/pochodne.mjs` (`premieStatystyk`);
   - okno testu: `module/walka/testy.mjs` (`wierszeTestu`, `wierszeStatystyki`);
   - okno ataku i obrony: `module/walka/atak.mjs` (`wierszeAtaku`, `wierszeObrony`);
   - okno zaklęcia: `module/walka/magia.mjs`;
   - otrzymywane obrażenia: `module/rules/obrazenia.mjs` (`policzObrazenia`, pole `ochrona`).
7. **Edycja w Foundry**: arkusz atutu (`module/apps/arkusz-przedmiotu.mjs`, `efektyDoEdycji`,
   szablon `templates/item/przedmiot.hbs`) pokazuje przy każdym rodzaju tylko pasujące pola. Arkusz archetypu,
   i typu ma je przy każdym poziomie. Arkusz plemienia efektów nie pokazuje: pochodzą tylko z plików w `content/`. Postać, która dostała
   archetyp albo plemię przed dopisaniem efektu, dostanie go dopiero po ponownym przeciągnięciu z kompendium.

Kod czyta efekty zawsze z przedmiotów na postaci, nigdy z kompendium. Dzięki temu atut zrobiony ręcznie w świecie
albo z innego modułu działa tak samo jak atut z Podręcznika.

## Efekt czasowy

Zaklęcie, okrzyk, receptura, atut, zdolność i broń mają pole `czasowy`: nazwa, liczba tur, efekty i stany. Po użyciu karta
w czacie pokazuje przyciski „Nałóż” (`module/walka/efekty-czasowe.mjs`), a cel dostaje przedmiot typu „efekt”, który
liczy się jak atut. Tury odlicza `efektyNaKoniecTury` na końcu tury celu; zasady odliczania są
w `module/rules/efekty-czasowe.mjs`. Stany z efektu leżą w polu `stany` przedmiotu „efekt” i znikają razem z nim; ikona
na żetonie to tylko ich odbicie (`wyrownajIkonyEfektu` w `module/documents/actor.mjs`). Krwawienie ma własne tury.
Efekt i stan z `rosnie: true` mnoży się w chwili nałożenia (`ileRazy` i `pomnozEfekt` w `module/rules/efekty-czasowe.mjs`):
okrzyk przez Zaliczenia, zaklęcie przez Wzmocnienia, atak przez przebicia celu co `coIle`, a wiadomość bez rzutu przez
liczbę z pola „Ile razy”. Wiadomość trzyma dane przed mnożeniem, bo Kość Heroizmu może jeszcze zmienić wynik. W plikach `content/` pole `czasowy` ma tę samą nazwę
(opis w [CONTRIBUTING.md](../CONTRIBUTING.md)), a sprawdza je `sprawdzCzasowy` w `tools/pola.mjs`. Poziomy archetypów i typów
mają je tylko w arkuszu w Foundry.

## System i moduł z treścią

- **System** `tales-of-eleora` (`system.json`, folder `module/`) ma cały kod: rodzaje efektów, sprawdzanie, liczenie
  i okna.
- **Moduł** `tales-of-eleora-core` (`core/module.json`) ma treść: kompendia atutów, archetypów, plemion i reszty.
  Źródło treści jest jedno, w `content/`. `build-packs` kieruje każdy folder do `packs/` systemu albo `core/packs/`
  modułu, zależnie od tego, który manifest deklaruje dane kompendium.

Wynika z tego:

- **nowy atut albo efekt poziomu** (istniejącym rodzajem) to zmiana treści, czyli modułu;
- **nowy rodzaj efektu** to zmiana systemu. Moduł z atutami, które go używają, działa dopiero z nowym systemem. Akcja
  wydania sama ustawia `relationships.systems[].compatibility.minimum` w `core/module.json` na wersję wydawanego
  systemu, bo oba pakiety wychodzą razem. Przy wydaniu ręcznym ustaw to pole samodzielnie, inaczej gracz ze starym
  systemem dostanie atuty, których efekty nic nie robią.
- Kod nie zakłada, że moduł jest włączony. Gdy kod musi sięgnąć do kompendium, robi to tylko przez `kompendium()`
  z `module/kompendia.mjs`.

## Przepis 1: atut istniejącym rodzajem (tylko YAML)

1. Skopiuj podobny plik z `content/atuty/`. Dobre wzory:
   - stała premia: `wytrzymaly.md` (`statystyka: zatrucie`), `zolnierski-krok.md` (`ruch`);
   - cecha negatywna: `strachliwy.md` (`hart` −1), `slaba-glowa.md` (`ochrona` −1, czyli więcej obrażeń);
   - premia w sytuacji z opisu (gracz zaznacza w oknie): `przedsiebiorczy.md`, `bezpieczny-szal.md`,
     `samotny-wilk.md`, `skory-do-bitki.md` (`zawsze: false`);
   - dodanie atrybutu do testu: `argument-sily.md` (`pula` z `naPoziom: sila`);
   - zamiana atrybutu: `zreczny-piesciarz.md`, `charyzmatyczny-wystep.md` (`zamiana`);
   - dodatkowe obrażenia: `piesciarz.md` (tylko bez broni), `nozownik.md`, `nieruchomy-cel.md` (`bron: obrazenia`);
   - reakcja z ramki w opisie (sama trafia na listę akcji): `prowokacja.md`;
   - sam opis, bez efektów: `zasady.md`.
2. Tekst opisu weź ze strony zasad (https://talesofeleora.com/postac/#atuty). Nie zmyślaj działania.
3. Uruchom `npm run build-packs`. Błąd podaje plik, pozycję i dozwolone wartości.

Efekt poziomu archetypu albo typu zapisuje się tak samo, plus `odPoziomu: N` (wzór: `content/archetypy/wojownik/_archetyp.md`).
Plemię ma efekty bez poziomu (wzór: `content/plemiona/smolycze.md`).

Gdy warunek jest trudny do sprawdzenia automatem („gdy jesteś w Szale”, „gdy cel jest Unieruchomiony”), daj
`zawsze: false`. Pozycja pojawi się w oknie rzutu, a gracz ją zaznaczy.

## Przepis 2: nowy rodzaj efektu (na przykładzie `zamiana`)

`zamiana` sprawia, że umiejętność testuje się innym atrybutem (Zręczny Pięściarz: Walka Wręcz Zręcznością zamiast
Siłą). Zrobiono go tak; nowy rodzaj robisz w tych samych krokach.

1. **Rodzaj i cele** w `module/config.mjs`, obiekt `EFEKTY_ATUTOW`:
   ```js
   zamiana: { cele: Object.keys(UMIEJETNOSCI) }
   ```
   `cele` to lista dozwolonych wartości po dwukropku (`- zamiana: walkaWrecz`).
2. **Nowe pole efektu**, jeśli rodzaj go potrzebuje (tu `atrybut`): dopisz je w `module/data/items.mjs`, funkcja
   `efekty()`.
3. **Sprawdzanie** w `tools/pola.mjs`, funkcja `sprawdzEfekty`:
   - dopisz pole do listy `POLA_EFEKTU`;
   - dopisz blok `if (rodzaj === "zamiana") { … }`: wymagane pole, dozwolone wartości, czytelny komunikat po polsku;
   - pole użyte przy złym rodzaju niech daje błąd (`„atrybut” działa tylko przy „zamiana”`).
4. **Czysta funkcja** w `module/rules/atuty.mjs`: `zamianyAtrybutu(efekty, { umiejetnosc, atrybut, pule })`. Bierze
   listę efektów i dane testu, zwraca wiersze okna rzutu `{ etykieta, wartosc, aktywne }`. Bez `game`, `ui`
   i innych rzeczy Foundry, żeby dało się ją testować w Node.
5. **Test** w `test/rules.test.mjs`. Skopiuj i zmień:
   ```js
   test("atut „zamiana”: test umiejętności innym atrybutem jako różnica pul", () => {
     const pule = { sila: 2, zrecznosc: 4 };
     const e = efektyAtutow([atut("Zręczny Pięściarz", [efekt("zamiana", "walkaWrecz", { atrybut: "zrecznosc" })])]);
     assert.equal(zamianyAtrybutu(e, { umiejetnosc: "walkaWrecz", atrybut: "sila", pule })[0].wartosc, 2);
   });
   ```
   `atut()` i `efekt()` to pomocnicze funkcje z tego pliku.
6. **Użycie w oknie**: `module/walka/testy.mjs` (`wierszeTestu` i `wierszeZamianyAtrybutu`, które dopisuje opis „Siła
   zamiast Charyzmy”) oraz `module/walka/atak.mjs` (`wierszeAtaku`). Okno rzutu ma jedną listę kości, więc zamiana
   to wiersz z różnicą: pula nowego atrybutu minus pula starego. Tak samo działają Uniwersalna i Krótka broń
   (`zamianyUmiejetnosci` w `module/rules/bron.mjs`).
7. **Edycja w Foundry**: w `module/apps/arkusz-przedmiotu.mjs` (`efektyDoEdycji`) ustaw, które pola widać przy tym
   rodzaju (`maAtrybut`), a w `templates/item/przedmiot.hbs` dodaj pole formularza.
8. **Nazwy w interfejsie** w `lang/pl.json`: `EL.Atut.rodzaj.<rodzaj>`, a dla nowych celów `EL.Atut.cel.<cel>`.
9. **Instrukcja dla autora**: wiersz w tabeli rodzajów w `CONTRIBUTING.md` i przykład atutu w `content/atuty/`.

Drugi wzór to `bron: obrazenia` (+N obrażeń z opcjonalnym polem `atak: bezBroni|wrecz|dystans`). Tu nie trzeba było
nowego rodzaju: wystarczył nowy cel w `bron`, pole `atak` i jeden warunek w `wierszeBroniZAtutow`. Wiersz okna ataku
dostaje `premiaObrazen`, a resztę liczy już `module/czat/karty.mjs`. Zanim dodasz rodzaj, sprawdź, czy nie wystarczy
nowy cel.

## Komendy

- `npm install`: raz, po pobraniu repozytorium.
- `npm test`: testy zasad (`test/*.test.mjs`), kilka sekund, bez Foundry.
- `npm run build-packs`: sprawdza całą treść i buduje kompendia.
- `npm run deploy`: kopiuje system i moduł do lokalnego Foundry (`%LOCALAPPDATA%\FoundryVTT\Data`). Potem w Foundry
  odśwież świat (F5), przeciągnij atut na postać i otwórz test albo atak. Inną ścieżkę danych podaje się zmienną
  `FOUNDRY_DATA`.

## Pierwsze zadania

Każde zadanie to: rodzaj albo cel w `config.mjs`, sprawdzanie, czysta funkcja z testem, użycie i przykład w treści.

1. **Pechowiec** („o jedną kostkę Heroizmu mniej”): na rozgrzewkę, sam YAML. Cel `statystyka: heroizm` już istnieje
   (`pochodne.mjs` liczy z niego limit Heroizmu). Zrób plik `content/atuty/pechowiec.md` z wartością −1.
2. **Pierwsza Blizna** („Inicjatywa rośnie o 3”): nowy cel `statystyka: inicjatywa`. Rzut inicjatywy bierze formułę
   z `module/rules/inicjatywa.mjs` (`FORMULY_INICJATYWY`, dziś z ręczną poprawką `@walka.inicjatywaBonus`).
   Podpowiedź: w `pochodne.mjs` dopisz premię z atutów do `s.inicjatywa` i dodaj ją do obu formuł.
3. **Celność** („do 4 znaczników Celowania na jednej postaci”): limit jest stałą `MAX_CELOWANIA` w
   `module/rules/celowanie.mjs`. Podpowiedź: nowy cel (np. `limit: celowanie`), a funkcje `dodajCelowanie`
   i `premiaAtaku` niech biorą limit jako parametr z domyślną wartością 3.
4. **Delikatny, Fajtłapa i podobne** („rozwijanie Krzepy kosztuje o 5 punktów więcej za poziom”): koszt liczą
   `kosztAtrybutu` i `kosztUmiejetnosci` w `module/rules/rozwoj.mjs`, a `kosztPostaci` składa je w wydane PD.
   Dodaj rodzaj efektu `kosztRozwoju` z celem atrybutu (Delikatny: +5 za poziom Krzepy) i przekaż efekty do
   `kosztPostaci`, z testem. Do tego czasu gracz wpisuje różnicę w ręcznych poprawkach.

5. **Pancerny** (Wojownik, poziom 7: „Pancerze mają o jeden mniejszy Ciężar”): nowy cel, np.
   `statystyka: ciezarPancerza`. Podpowiedź: w `prepareDerivedData` (`module/data/actor.mjs`) odejmij premię od
   ciężaru każdego założonego pancerza osobno, nie mniej niż 0. Zwykły `statystyka: ciezar` odejmuje od całego
   wyposażenia, więc tu nie pasuje.
6. **Zamiana atrybutu z innej grupy** (np. Charyzma → Siła): dziś `build-packs` jej nie przepuszcza, bo okno rzutu
   dolicza tylko różnicę pul, a modyfikator grupy (fizyczny/psychiczny) i kary ze stanów zostają ze starego
   atrybutu. Podpowiedź: w `zamianyAtrybutu` dolicz też różnicę modyfikatorów grup, z testem.

Zanim dodasz kod, zajrzyj do `docs/PLAN.md` (etap 7). Większych mechanizmów (stany przy trafieniu, zwierzęcy
towarzysze, nowe zasoby) nie zaczynaj bez ustaleń.
