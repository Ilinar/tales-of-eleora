# Plan: wszystkie atuty w kompendium

Strona zasad (https://talesofeleora.com/postac/, część „Atuty”) ma ponad 300 atutów w siedmiu kategoriach: cechy
pozytywne, cechy plemienne, cechy negatywne, zdolności ogólne, zdolności bojowe, zdolności magiczne i Szkoły
Fechtunku. Celem jest mieć w kompendium wszystkie, a przy każdym działanie, które Foundry potrafi policzyć samo.
Co ile pracy kosztuje, opisuje `docs/ATUTY-OCENA.md`, jak dodać atut krok po kroku: `docs/ATUTY-PROGRAMISTA.md`.
Co już zrobione, a co czeka, pokazuje lista kontrolna `docs/ATUTY-STAN.md`.

## Decyzje użytkownika

- Do kompendium trafiają wszystkie atuty. Wolno dopisywać nowe rodzaje efektów w kodzie systemu.
- Kolejność: najpierw dodatki w kodzie, od prostszych do trudniejszych, razem z atutami, które z nich korzystają.
  Potem atuty, które wystarczy opisać w nagłówku pliku (takie, które autor zasad mógłby dodać sam). Magia na końcu.
- Nowy rodzaj efektu, z którego korzysta wiele atutów, musi dać się dodać i zmienić w oknie atutu w Foundry, tak
  jak okrzyki. Wyjątek: atut o rozbudowanym, jednorazowym działaniu dostaje własny kod w systemie. Okno atutu
  pokazuje wtedy tylko, który kod atut uruchamia, a opis zostaje do edycji.
- Atut z wariantami (Tatuaż Mazari, Kalectwo, mutacje Dotkniętego Mgłą, Smolne Maski, Stado, Zaszczytne Blizny,
  Rzemiosło, Czekota, Wychowanek Akademii, techniki Szkół Fechtunku) to osobny atut na każdy wariant, np.
  „Tatuaż Mazari: Żaba”. Każda grupa wariantów poza Szkołami Fechtunku ma też pusty atut, który po dodaniu do
  postaci pyta o wariant (pole `warianty`, `CONTRIBUTING.md`).
- Plan i lista kontrolna leżą w repozytorium, bo praca może skończyć się na innym komputerze.

## Jak praca idzie: partiami

Partia to jeden dodatek w kodzie razem z atutami, które z niego korzystają, albo jedna kategoria prostych atutów.
Po każdej partii:

1. `npm test` i `npm run build-packs` przechodzą bez błędów;
2. partia i jej atuty są odhaczone w `docs/ATUTY-STAN.md`;
3. commit i push na `main` (zatwierdzenie tego planu to zgoda na push w tej pracy, bez tagu `v*`).

Błąd w jednej partii nie psuje reszty, a po przerwie praca rusza od pierwszej nieodhaczonej partii.

## Przygotowanie

- Narzędzie `npm run atuty-ze-strony` czyta stronę zasad i zapisuje szkielety plików `content/atuty/<nazwa>.md`:
  nazwa, rodzaj, koszt, wymagania i opis ze strony. Warianty rozbija na osobne atuty i zapisuje pusty atut grupy, Szkoły Fechtunku i ich
  techniki zapisuje w `content/atuty/szkoly-fechtunku/`. Istniejących plików nigdy nie nadpisuje.
  - `npm run atuty-ze-strony -- --lista`: wszystkie atuty ze strony, kategoria, koszt, plik i czy już jest;
  - `npm run atuty-ze-strony -- --kategoria negatywna`: szkielety całej kategorii (pozytywna, plemienna,
    negatywna, uzytkowa, bojowa, magiczna, szkoly);
  - `npm run atuty-ze-strony -- --nazwy "Bum,Tatuaż Mazari"`: szkielety wybranych atutów; nazwa atutu
    z wariantami wybiera wszystkie warianty;
  - `--plik strona.html` czyta zapisaną stronę zamiast pobierać ją z internetu, a `--cel katalog` zapisuje
    gdzie indziej (do próby).
- Kompendium atutów ma foldery według rodzaju (Cechy pozytywne, plemienne, negatywne, Zdolności ogólne,
  Zdolności bojowe, Zdolności magiczne) i folder Szkoły Fechtunku. Pliki atutów zostają na swoich miejscach, bo identyfikator wpisu
  w kompendium powstaje ze ścieżki pliku: przeniesienie pliku zerwałoby powiązania w światach graczy.

## Etap 1: małe nowe rodzaje efektów

Każdy dodatek to osobna partia, w tej kolejności: darmowe działanie, premia zależna od liczby, stan po trafieniu,
rozszerzenia Celowania, koszt rozwoju, Splendor i Inicjatywa, Hart przeciwnika w teście spornym, inna
umiejętność zamiast zwykłej, inny atrybut w Obronie, premia równa atrybutowi, stała premia włączana sytuacją,
próg Zacięcia, trudność testu, większe obrażenia z Krwawienia i trucizn, Kość Heroizmu poza limitem.

Każdy dodatek przechodzi tę samą drogę (szczegóły: „Przepis 2” w `docs/ATUTY-PROGRAMISTA.md`):

1. rodzaj efektu w `module/config.mjs` (`EFEKTY_ATUTOW`), model danych `module/data/items.mjs`, sprawdzanie
   pliku w `tools/pola.mjs`;
2. czysta funkcja w `module/rules/` z testem w `test/`;
3. użycie w rzutach i na karcie (`module/walka/`, `module/rules/pochodne.mjs`);
4. edycja w oknie atutu w Foundry (`module/apps/arkusz-przedmiotu.mjs`, `templates/item/przedmiot.hbs`) i napisy
   w `lang/pl.json`;
5. wiersz w tabeli rodzajów efektów w `CONTRIBUTING.md`;
6. zapis i odczyt przez `npm run import-tresci` z testem w `test/import-tresci.test.mjs`;
7. atuty, które korzystają z dodatku: szkielet narzędziem, efekty w nagłówku, na końcu opisu kursywą
   „W Foundry: …”.

Przed nowym rodzajem efektu warto sprawdzić, czy nie wystarczy nowy cel rodzaju, który już jest.

## Etap 2: dodatki średnie

Kara dla przeciwnika, pamięć przez kilka tur, inny wynik ataku, preparaty alchemiczne w walce i automatyczne
warunki dla najczęstszych przypadków (Szał, Powalenie, Unieruchomienie, rodzaj broni). Ta sama droga co w etapie 1,
z edycją w oknie atutu; tam, gdzie się da, na efektach nakładanych na cel (`module/walka/efekty-czasowe.mjs`).
Atut o rozbudowanym, jednorazowym działaniu dostaje własny kod w systemie wiązany polem `skrypt: <nazwa>` (lista
do wyboru w oknie atutu), bez ustawień tego kodu w oknie.

## Etap 3: duże części systemu

- Do zrobienia: Kości Brawury i Łzy Svara (nowy licznik na karcie, wydawanie z czatu), ataki na wiele celów (jeden
  rzut przeciw Obronie kilku zaznaczonych celów), liczenie mutacji i kalectw (PD i Zdrowie za poziom, Splendor co
  dwa poziomy).
- Tylko projekt do decyzji użytkownika, bez kodu: Zwierzęcy Towarzysze i obszary na mapie (Pył, Oliwy, Miny,
  Sztandar). Dotykają Władcy Bestii, Alchemika i mapy, więc użytkownik musi wybrać wygląd i działanie. Propozycja
  z opcjami trafi do „Otwartych spraw” w `docs/ATUTY-STAN.md`. Do decyzji atuty z tej grupy mają sam opis.

## Etap 4: pozostałe atuty bez magii

Wszystkie atuty, których jeszcze nie ma, poza magią: opis ze strony słowo w słowo, efekty rodzajami, które już
działają, a na końcu kursywą „W Foundry: …”, co liczy system, a co gracz. Warunek z opisu („gdy walczysz…”) to
efekt do zaznaczenia w oknie rzutu (`zawsze: false`). Sześć partii: cechy pozytywne i plemienne, cechy negatywne,
zdolności ogólne, zdolności bojowe w dwóch partiach, Szkoły Fechtunku. Te partie mogą iść równolegle, każda
w swoich plikach.

## Etap 5: magia

Zdolności magiczne i atuty o magii z obecnej strony: nowy rodzaj atutu `magiczna` (nowa sekcja na karcie:
`RODZAJE_CECH` w `module/config.mjs`, `lang/pl.json`, szablon karty, folder w kompendium), efekty rodzajami, które
obejmują zaklęcia (`module/walka/magia.mjs`). W opisie notatka, że tekst pochodzi sprzed przebudowy magii.

## Podział pracy (Claude)

- Główna sesja zleca partie, sprawdza, odhacza, commituje i pushuje. Nie czyta strony zasad ani pełnych zmian
  w kodzie i nie pisze kodu ani treści atutów.
- Każdą partię robi agent `worker` (Opus, wysiłek medium). Kolejne dodatki tego samego etapu dostaje ten sam
  agent, bo zna już kod; gdy jego rozmowa za bardzo urośnie, nowy agent dostaje krótkie zlecenie oparte na tym
  pliku i `docs/ATUTY-STAN.md`. Agenci dodatków w kodzie pracują po kolei, bo zmieniają te same pliki.
- Agent oddaje krótki raport: zmienione pliki, wynik `npm test` i `npm run build-packs`, atuty dodane i odłożone,
  nowe pytania do autora zasad. Bez wklejania kodu.
- Główna sesja po każdej partii sama uruchamia `git diff --stat`, `npm test` i `npm run build-packs`: dowodem jest
  jej własne uruchomienie, nie raport agenta.
- Na koniec każdego etapu jeden przegląd (`reviewer`, Opus, wysiłek high): pełne testy, przegląd całego etapu
  z porównaniem co najmniej co dziesiątego nowego atutu ze stroną zasad, poprawki, commit.

## Zasady przez całą pracę

- Opis zawsze ze strony zasad, działania nie zmyślamy. Przy niejasności rozsądne założenie i nowe pytanie
  w `docs/PYTANIA-DO-AUTORA.md` razem z tym, jak system działa do czasu odpowiedzi.
- Kolory pergaminu tylko w arkuszach (zob. `CLAUDE.md`).
- Bez uruchamiania Foundry, bez tagu `v*` i bez podnoszenia wersji: nic nie trafia do graczy.
- Po każdym etapie: `docs/PLAN.md`, `docs/POSTEPY.md` dla testerów i `docs/ATUTY-OCENA.md` (zrobione dodatki
  znikają z listy do zrobienia).
- Gdy zostaje mało czasu, lepiej skończyć bieżącą partię i ją zacommitować niż zaczynać następną.
- Po zamknięciu całej pracy ten plik i `docs/ATUTY-STAN.md` znikają, a to, co aktualne, trafia do `docs/PLAN.md`
  i `docs/ATUTY-OCENA.md`.

## Sprawdzanie

- Po każdej partii: `npm test` i `npm run build-packs` bez błędów; atuty w `content/atuty/` zgadzają się
  z odhaczonymi w `docs/ATUTY-STAN.md`.
- Każdy nowy rodzaj efektu ma test czystej funkcji, test zapisu i odczytu przez `import-tresci` oraz pole w oknie
  atutu.
- Na koniec całej pracy lista do sprawdzenia w Foundry w `docs/POSTEPY.md`: przeciąganie atutów każdej kategorii,
  dodawanie i zmiana nowych rodzajów efektów w oknie atutu, nowe pozycje w oknach rzutu.

## Jak wznowić na innym komputerze

1. `git pull`.
2. Przeczytaj ten plik i `docs/ATUTY-STAN.md`.
3. Zacznij od pierwszej nieodhaczonej partii w `docs/ATUTY-STAN.md`. Atuty tej partii są wypisane niżej w tym
   samym pliku, razem z nazwą pliku w `content/atuty/`.
4. Sesja potrzebuje zgody na zapis plików i uruchamianie `npm`, `node` i `git` bez pytania, inaczej każda partia
   zatrzyma się na pytaniu o zgodę.
