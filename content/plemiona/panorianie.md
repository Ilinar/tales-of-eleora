---
typ: plemie
nazwa: Panorianie
jezyki: "Panorski, Wysoki Panorski"
umiejetnosci:
  sterowanie: 1
  perswazja: 1
  etykieta: 1
premie:
  - umiejetnosc: sterowanie
    nazwa: "Pańskie Konie: konie i zaprzęg"
    wartosc: 1
  - umiejetnosc: blef
    nazwa: "Panorskie Zwyczaje: w Wysokim Panorskim"
    wartosc: 1
  - umiejetnosc: perswazja
    nazwa: "Panorskie Zwyczaje: w Wysokim Panorskim"
    wartosc: 1
efekty:
  # Trochę boli, ale dam radę…: Praca w czasie Odpoczynku (pole w oknie Pracy) i kara 2 kości w teście Odpoczynku (do zaznaczenia).
  - okno: pracaWOdpoczynku
  - pula: odpoczynek
    wartosc: -2
    zawsze: false
    nazwa: "Trochę boli, ale dam radę…"
  # Krwią i Blizną: +1 kość do Ataku i Obrony za każde stracone 4 punkty życia.
  - pula: atak
    zaKazde: straconeZdrowie
    coIle: 4
  - pula: obrona
    zaKazde: straconeZdrowie
    coIle: 4
---
Panorianie to jeden z dwóch założycielskich ludów Panleorii – właśnie od nich pochodzi idea Panów i szlachty oraz ich potężny wpływ na życie społeczne Panleorii. Panorianie zamieszkują wielkie niziny na zachodnim brzegu Wesali. Panorscy kmiecie w większości zajmują się uprawą roli, a cała Panleoria żywi się panorskim zbożem i owocami.

Panorianie są dumnym i bitnym narodem, bardzo cenią sobie własne tradycje i zwyczaje i szczycą się nimi. Dla Panorian najważniejsza jest wolność. Bardzo nie lubią, gdy im się coś narzuca, i często buntują się przeciw rozkazom, przez co inne ludy uważają ich za krnąbrnych i zadufanych w sobie. Jednak jeśli Panorianina się o coś poprosi, bardzo rzadko odmawia. Z tej cechy wynika też słynna panorska gościnność, o której opowiadane są legendy.

Jako że język panorski jest językiem urzędowym Panleorii, każdy Panorianin umie posługiwać się Wysokim Panorskim. Wielką miłością Panorian są konie i jazda na nich – każdy Panorianin ma lub pragnie mieć konia, a wyścigi i zawody w ujeżdżeniu koni są najważniejszą rozrywką zarówno w najmniejszych wioskach, jak i na dworach Panów. Panorianie są dumni ze swych koni, powszechnie uznawanych za najwspanialsze w Eleorze, a ich jazda, nazwana na cześć kontynentu Elearią, nie ma sobie równych w całej Panleorii.

Symbolem Panorii jest biały orzeł na niebieskim tle, symbolizującym błękit nieba. Charakterystyczną dla Panorian fryzurą jest Orli Czub, często nazywany po prostu Czubem.

- **Wysoki Panorski** – Każdy Panorianin zaczyna grę z umiejętnością mówienia po Panorsku i w Wysokim Panorskim.

## Cecha – Pańskie Konie

Zaczynasz grę z umiejętnością Sterowanie na 1 poziomie. Otrzymujesz premię 1 kostki do testów prowadzenia koni i zaprzęgu.

*W Foundry: Sterowanie na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy prowadzisz konia albo zaprzęg, zaznacz w oknie testu Sterowania pozycję „Pańskie Konie: konie i zaprzęg”.*

## Cecha – Panorskie Zwyczaje

Idea Panów i szlachty, a wraz z nią cały wzorzec zachowania elit Panleorii, wywodzi się z panorskiej kultury i typowo panorskich zwyczajów. Zaczynasz grę z umiejętnościami Perswazja i Etykieta na 1 poziomie. Otrzymujesz premię 1 kostki do testów Blefu i Perswazji, gdy porozumiewasz się Wysokim Panorskim.

*W Foundry: Perswazję i Etykietę na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy mówisz Wysokim Panorskim, zaznacz w oknie testu Blefu albo Perswazji pozycję „Panorskie Zwyczaje: w Wysokim Panorskim”.*

## Cecha – Trochę boli, ale dam radę…

Raz na okno w czasie Odpoczynku możesz wykonać okno Pracy. Otrzymujesz wtedy karę 2 kostek do każdego z nich.

*W Foundry: w oknie „Praca” (ramka „Czas wolny (Okno)” na zakładce Postać) zaznacz „W czasie Odpoczynku”. Test Pracy dostanie wtedy karę 2 kości i nie zwiększy licznika akcji Okna. W teście Odpoczynku zaznacz pozycję „Panorianie: Trochę boli, ale dam radę…” (−2 kości). Czy to pierwsza taka Praca w tym Oknie, system nie sprawdza.*

## Cecha – Krwią i Blizną

Panorianie walczą do końca, a z każdą raną ich determinacja rośnie – za każde stracone 4 punkty życia otrzymujesz premię jednej kości do testów Ataku i Obrony.

*W Foundry: okna ataku i obrony mają pozycję „Panorianie” z liczbą punktów życia, które postać straciła (z paska Zdrowia), i dodają 1 kość za każde pełne 4. Liczbę popraw w oknie, gdy trzeba.*
