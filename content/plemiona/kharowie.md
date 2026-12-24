---
typ: plemie
nazwa: Kharowie
jezyki: "Panorski, dialekt Kharów"
umiejetnosci:
  atletyka: 1
  zastraszanie: 1
  blef: 1
premie:
  - umiejetnosc: percepcja
    nazwa: "Obozowisko: w czasie obozowania"
    wartosc: 1
  - umiejetnosc: zastraszanie
    nazwa: "Zbójecka Gęba: napad albo ucieczka"
    wartosc: 2
  - umiejetnosc: blef
    nazwa: "Zbójecka Gęba: napad albo ucieczka"
    wartosc: 2
ekwipunek: ["Czekota"]
efekty:
  # Tołhaj: Kradzież w Oknie testem Broni Ciężkiej, Broni Lekkiej, Walki Wręcz albo Alchemii (okno Pracy).
  - okno: kradziezBojowa
  # Napad: pierwszy Ruch w walce bez Akcji (sam, przy przycisku „Ruch” na liście akcji).
  - ulga: akcja
    nazwa: Ruch
    koszt: bezAkcji
    okres: walka
  # Napad: po przeciwniku, który stracił przytomność od twojego ataku, następny Ruch też bez Akcji.
  - ulga: akcja
    nazwa: Ruch
    koszt: bezAkcji
    zawsze: false
    gdy: poNokaucie
---
Kharowie to plemię zamieszkujące góry na południowym krańcu Panleorii. Ziemie Kharów na zachodzie graniczą z Zębami, a od wschodu ze Spalonym Morzem. Kraj Kharów został przyłączony do Panleorii jako ostatni, na mocy hołdu lennego złożonego Casmirowi przez księcia Kharu – Dratwę XVI Uległego. Dlatego Kharowie ze wszystkich plemion Panleorii najmocniej czują swoją odrębność, a ich język najbardziej różni się od języków pozostałych panleorskich plemion.

Khar jest największą i najbardziej jałową z krain Panleorii, a jego większa część leży w wysokich górach. Głównym zajęciem Kharów jest hodowla i wypas owiec na górskich łąkach. Tylko najbardziej wytrzymali są w stanie przetrwać w górach Kharmoru, gdzie w każdej mgle może czaić się bestia.

Kharowie nie lubią opuszczać gór, a jeśli to robią, mają ku temu dobre powody. Wśród innych plemion uchodzą za nieco staroświeckich, jako że technika i moda docierają w góry później niż w inne rejony Panleorii. Drugim powodem jest kultywowana przez nich tradycja Tołhaju, będącego rytuałem przejścia chłopca w dorosłość. Młodzi Kharowie, by stać się dorosłymi, muszą pójść w Tołhaj – czyli udać się na wyprawę rabunkową poza granice Kharu. Stąd też nie najlepsza opinia Kharów wśród innych ludów Panleorii. Kharowie często są nazywani bandytami i barbarzyńcami.

Charakterystyczną dla Kharów bronią są ich topory zwane Czekotami, z którymi się nie rozstają, bardzo często używając ich jako lasek. W rękach Khara Czekota to zabójcze narzędzie, które Kharowie z lubością wykorzystują nie tylko w boju, ale i w codziennych pracach.

Kharowie znani są ze swojego czarnego humoru i zamiłowania do robienia sobie nawzajem dowcipów, co można nazwać ich narodowym sportem. Dzięki temu każdy mieszkaniec Kharu od dziecka uczy się blefować i rozpoznawać blef.

Symbolem Kharów jest kruk na szarym tle. Kharowie w większości mają czarne, kędzierzawe włosy.

- **Kharska Gwara** – Kharowie rozpoczynają grę z umiejętnością mówienia po Panorsku i w dialekcie Kharów.

## Cecha – Obozowisko

Zaczynasz grę z umiejętnością Atletyka na 1 poziomie. Otrzymujesz premię 1 kostki do testów w trudnych warunkach noclegowych oraz do testów Percepcji w czasie obozowania.

*W Foundry: Atletykę na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. W czasie obozowania zaznacz w oknie testu Percepcji pozycję „Obozowisko: w czasie obozowania”. W innych testach w trudnych warunkach noclegowych wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Zbójecka Gęba

Zaczynasz grę z umiejętnościami Zastraszanie i Blef na 1 poziomie. Otrzymujesz premię 2 kostek do testów Zastraszania i Blefu podczas napadów i ucieczek.

*W Foundry: Zastraszanie i Blef na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Podczas napadu albo ucieczki zaznacz w oknie testu Zastraszania albo Blefu pozycję „Zbójecka Gęba: napad albo ucieczka”.*

## Cecha – Tołhaj

Aby stać się dorosłym, Khar musi pójść na tołhaj – a więc sprawdzić się w boju, a przede wszystkim w czasie wszelkiego rodzaju napadów i zasadzek. Możesz używać umiejętności bojowej (Broń ciężka, Broń lekka, Walka wręcz lub Alchemia), aby wykonać okno Kradzieży.

*W Foundry: w ramce „Czas wolny (Okno)” na zakładce Postać kliknij „Praca” i wybierz Kradzież. W następnym oknie, obok miejsca kradzieży, wybierz umiejętność: Kradzież, Broń Ciężką, Broń Lekką, Walkę Wręcz albo Alchemię.*

## Cecha – Napad

Wiesz, kiedy wejść do Walki i kiedy z niej wyjść. Pierwsza akcja Ruchu w każdej walce nie zużywa akcji. Raz na walkę możesz aktywować tę zdolność ponownie (znów możesz wykonać darmową akcję Ruchu), gdy po twoim ataku przeciwnik straci przytomność.

*W Foundry: pierwszą akcję Ruchu w walce wykonaj przyciskiem „Ruch” na liście akcji. Nie zużyje ona Akcji, a żeton przesuń sam. Gdy przeciwnik straci przytomność od twojego ataku, następny Ruch z listy też nie zużyje Akcji. Wtedy system zapyta o koszt z zaznaczoną pozycją „Kharowie: Darmowa”. Zasady pozwalają na to raz na walkę, więc przy kolejnym takim przeciwniku w tej walce wybierz zwykły koszt.*
