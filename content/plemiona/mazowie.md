---
typ: plemie
nazwa: Mazowie
jezyki: "Mazarski, Panorski"
umiejetnosci:
  alchemia: 1
  zastraszanie: 1
  perswazja: 1
premie:
  - umiejetnosc: wiedza
    nazwa: "Znawcy Trzęsawisk: na bagnach"
    wartosc: 1
  - umiejetnosc: natura
    nazwa: "Znawcy Trzęsawisk: na bagnach"
    wartosc: 1
  - umiejetnosc: zastraszanie
    nazwa: "Żabia Wredota: pozbycie się kogoś"
    wartosc: 2
  - umiejetnosc: perswazja
    nazwa: "Żabia Wredota: pozbycie się kogoś"
    wartosc: 2
# Bagienna Alchemia: znajomość wszystkich receptur 1 poziomu.
recepturyPoziom: 1
efekty:
  # Bagienna Alchemia: 1 darmowy sukces w Alchemii w Oknie (okno Pracy).
  - okno: sukcesAlchemii
    wartosc: 1
  # Odruch: pierwsza Interakcja w walce bez Akcji (sama, przy przycisku „Interakcja” na liście akcji).
  - ulga: akcja
    nazwa: Interakcja
    koszt: bezAkcji
    okres: walka
  # Odruch: po przeciwniku, który stracił przytomność od twojego ataku, następna Interakcja też bez Akcji.
  - ulga: akcja
    nazwa: Interakcja
    koszt: bezAkcji
    zawsze: false
    gdy: poNokaucie
---
Mazowie to lud zamieszkujący Mazar – krainę jezior i bagien na wschodnim brzegu Wesali, na wschód od Panorii. Ich ziemie od Leorii oddziela rzeka Batog. Choć ziemie Mazów graniczą ze Skrajcem, oddzielają je od niego nieprzebyte moczary, więc zagrożenia płynące z Moskaru czy ze Stepów Ur nie stanowią dla Mazów problemu.

Znani są z nieufności, czasem wręcz opryskliwości wobec obcych, za to gdy już kogoś poznają, są najwspanialszymi przyjaciółmi, gotowymi skoczyć za nim w ogień. Ci, którzy przyjaźnią się z Mazami, twierdzą, iż mają oni wielkie serca i dlatego uczą się opryskliwości, żeby nikt ich nie wykorzystał, lecz czy te plotki są prawdziwe?

Mazowie w większości zajmują się uprawą Ognistego Ziela i handlem nim – jego liście są bardzo cenione jako krusz fajkowy, a wysuszone kwiaty są łatwopalne. Jako że Ogniste Ziele rośnie tylko na bagnach, wiele wiosek Mazów jest poukrywanych głęboko wśród bagien i moczarów, a ich domy budowane są na palach.

Przez wieki pracy z Ognistym Zielem, a także innymi rzadkimi ziołami występującymi na bagnach Mazaru, Mazowie poznali wiele ciekawych przepisów medycznych i alchemicznych, które są przekazywane w rodzinach od pokoleń. Pozostałe ludy Panleorii uważają, że każdy Maz jest alchemikiem.

Każdemu, kto pomyśli o Mazach i Mazarze, natychmiast przychodzą na myśl Mazari – słynni Lekarze-Zabójcy. Ci wytatuowani alchemicy żyją we wspólnocie, którą można porównać do świeckiego kultu i są mędrcami i obrońcami Mazaru.

Symbolem Mazów jest zielona ropucha na brązowym tle.

- **Mazarska Gwara** – Mazowie rozpoczynają grę z umiejętnością mówienia po Mazarsku i Panorsku.

## Cecha – Znawcy Trzęsawisk

Zaczynasz grę z umiejętnością Alchemia na 1 poziomie. W czasie wędrówki przez bagna potrafisz wybierać bezpieczne ścieżki – otrzymujesz premię 1 kostki do Wiedzy i Natury na terenach bagiennych.

*W Foundry: Alchemię na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Na terenach bagiennych zaznacz w oknie testu Wiedzy albo Natury pozycję „Znawcy Trzęsawisk: na bagnach”.*

## Cecha – Żabia Wredota

Znani z opryskliwości Mazowie już od dziecka ćwiczą język we wzajemnych docinkach. Zaczynasz grę z umiejętnościami Zastraszanie i Perswazja na 1 poziomie. Otrzymujesz premię 2 kostek do testów Zastraszania i Perswazji, gdy chcesz się kogoś pozbyć lub zakończyć relację.

*W Foundry: Zastraszanie i Perswazję na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy chcesz się kogoś pozbyć albo zakończyć relację, zaznacz w oknie testu Zastraszania albo Perswazji pozycję „Żabia Wredota: pozbycie się kogoś”.*

## Cecha – Bagienna Alchemia

Wieki pracy z ziołami i trującymi stworzeniami zamieszkującymi bagna Mazaru sprawiły, że Mazowie doskonale znają się na warzeniu wszelkiego rodzaju mikstur i trucizn. Zaczynasz grę ze znajomością wszystkich receptur 1 poziomu. Zawsze gdy wykonujesz okno Alchemii, otrzymujesz 1 darmowy sukces.

*W Foundry: wszystkie receptury 1 poziomu postać dostaje razem z plemieniem, bez gotowych sztuk. Gdy w oknie „Praca” (ramka „Czas wolny (Okno)” na zakładce Postać) wybierzesz Alchemię, test dostanie 1 darmowy sukces.*

## Cecha – Odruch

Na początku walki możesz za darmo użyć jednego z posiadanych preparatów alchemicznych. Raz na walkę możesz użyć tej zdolności ponownie, gdy po twoim ataku przeciwnik straci przytomność.

*W Foundry: na początku walki użyj preparatu z panelu Alchemii jak zwykle, a potem kliknij „Interakcja” na liście akcji. Pierwsza Interakcja w walce nie zużyje Akcji. Gdy przeciwnik straci przytomność od twojego ataku, następna Interakcja też nie zużyje Akcji. Wtedy system zapyta o koszt z zaznaczoną pozycją „Mazowie: Darmowa”. Zasady pozwalają na to raz na walkę, więc przy kolejnym takim przeciwniku w tej walce wybierz zwykły koszt. Przycisk „Rzuć” przy Pyle, Petardzie i Oliwie zużywa Akcję albo Reakcję jak zwykle: oddaj ją sobie na karcie (pole Akcje albo Reakcje w zakładce Bitwa).*
