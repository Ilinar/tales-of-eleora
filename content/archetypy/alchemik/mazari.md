---
typ: typ
nazwa: Mazari
archetyp: Alchemik
# Efekty zdolności dróg Mazari: „droga” to nazwa drogi z nagłówka „## Droga – Nazwa”, „odPoziomu” to poziom zdolności w tej drodze.
efekty:
  # Baran, poziom 1 – Tatuaż: przycisk darmowego Ruchu po maści albo miksturze.
  - darmowe: inne
    nazwa: "Baran: Ruch"
    opis: Po użyciu maści albo mikstury.
    droga: Baran
    odPoziomu: 1
  # Czapla, poziom 3 – Szyja Czapli: zasięg broni białej +1 m po aktywacji tatuażu, do akcji Ruchu (przełącznik przy zdolności).
  - statystyka: zasiegWrecz
    wartosc: 1
    zawsze: false
    droga: Czapla
    odPoziomu: 3
  # Skorpion, poziom 5 – Natura Skorpiona: przy ataku z Pełnej Flanki +1 obrażenie za każdą dawkę trucizny na broni (liczbę wpisuje gracz).
  - bron: obrazenia
    wartosc: 1
    zaKazde: dawki trucizny na broni lub dłoni (Pełna Flanka)
    droga: Skorpion
    odPoziomu: 5
  # Czapla, poziom 10 – Majestat Czapli: Intelekt do puli Ataku, gdy tatuaż jest aktywny.
  - pula: atak
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    droga: Czapla
    odPoziomu: 10
  # Rak, poziom 1 – Tatuaż: Zasłona i Parowanie bez tarczy dają po 2 punkty Obrony więcej, gdy działa maść.
  - statystyka: zaslona
    wartosc: 2
    zawsze: false
    gdy: mascBezTarczy
    droga: Rak
    odPoziomu: 1
  - statystyka: parowanie
    wartosc: 2
    zawsze: false
    gdy: mascBezTarczy
    droga: Rak
    odPoziomu: 1
  # Tygrys, poziom 1 – Tatuaż: Krwawienie po ataku bez broni za co najmniej 5 obrażeń, gdy działa maść.
  - stan: krwawienie
    prog: 5
    atak: bezBroni
    zawsze: false
    droga: Tygrys
    odPoziomu: 1
  # Wąż, poziom 5 – Bolesny Punkt: Intelekt do obrażeń ataku, gdy tatuaż jest aktywny.
  - bron: obrazenia
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    droga: Wąż
    odPoziomu: 5
  # Żmija, poziom 1 – Tatuaż: darmowe Ugryzienie po nałożeniu Trucizny (obrażenia z Przebić daje skrypt niżej).
  - darmowe: atak
    nazwa: Ugryzienie
    opis: Po nałożeniu Trucizny, Atak Wręcz zębami.
    droga: Żmija
    odPoziomu: 1
  # Żółw, poziom 1 – Tatuaż: 1 kość do Obrony i 1 punkt Pancerza (mniej obrażeń Fizycznych i Obuchowych), gdy działa maść.
  - statystyka: obrona
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 1
  - ochrona: fizyczne
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 1
  - ochrona: obuchowe
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 1
  # Żółw, poziom 3 – Skorupa: drugi raz to samo co tatuaż, gdy działa maść, a ty używasz Zasłony bez Tarczy.
  - statystyka: obrona
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 3
  - ochrona: fizyczne
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 3
  - ochrona: obuchowe
    wartosc: 1
    zawsze: false
    droga: Żółw
    odPoziomu: 3
  # Żółw, poziom 5 – Twardy jak skała: +1 obrażeń ataku wręcz za każdy punkt Pancerza spoza zbroi.
  - bron: obrazenia
    wartosc: 1
    atak: wrecz
    zaKazde: "punkt Pancerza spoza zbroi"
    droga: Żółw
    odPoziomu: 5
  # Sokół, poziom 7 – Pióra: +1 obrażenie za każde twoje trafienie atakiem dystansowym w tej walce.
  - bron: obrazenia
    wartosc: 1
    zaKazde: trafienieDystansWalka
    droga: Sokół
    odPoziomu: 7
  # Tygrys, poziom 10 – Tygrysia Skóra: +1 obrażenie ataku pięściami za każdą maść na tobie (liczbę wpisuje gracz).
  - bron: obrazenia
    wartosc: 1
    atak: bezBroni
    zaKazde: maści nałożone na siebie
    droga: Tygrys
    odPoziomu: 10
  # Żółw, poziom 7 – Żółwie Tępo: Zasłona bez Akcji w turze bez akcji Ruchu (przycisk wśród darmowych działań).
  - darmowe: zaslona
    nazwa: Żółwie Tępo
    opis: Gdy w tej turze nie wykonałeś akcji Ruchu.
    gdy: bezRuchuWTurze
    droga: Żółw
    odPoziomu: 7
  # Poziom 4 – Nowy Tatuaż: Wytrzymałość +2 za każdy Tatuaż Mazari na karcie (droga i atuty „Tatuaż Mazari: …”).
  - statystyka: zatrucie
    wartosc: 2
    zaKazde: tatuazeMazari
    odPoziomu: 4
  # Poziom 8 – Nowy Tatuaż: o 1 mniej Zatrucia z preparatu, który aktywuje twój tatuaż („Nałóż” na sobie).
  - statystyka: zatrucieTatuazu
    wartosc: 1
    odPoziomu: 8
  # Poziom 9 – Alchemiczna Skóra: 1 punkt Pancerza za każdy działający Tatuaż Mazari.
  - statystyka: pancerz
    wartosc: 1
    zaKazde: tatuazeAktywne
    odPoziomu: 9
  # Poziom 2 – Szkolenie Mazari: preparat z panelu Alchemii bez Akcji po Dobyciu.
  - darmowe: preparat
    nazwa: "Szkolenie Mazari: preparat"
    opis: Po Dobyciu preparatu, który aktywuje Tatuaż Mazari.
    gdy: poDobyciu
    odPoziomu: 2
  # Wąż, poziom 10 – Medycyna Węża: maści i mikstury, które używasz, dają przy „Nałóż” o 1 mniej Zatrucia.
  - statystyka: zatrucieMikstur
    wartosc: 1
    droga: Wąż
    odPoziomu: 10
  # Baran, poziom 5 – Z główki: darmowy atak wręcz głową w Szarży (okno ataku bez Akcji).
  - darmowe: atak
    nazwa: Z główki
    opis: Raz na turę, w ramach Szarży, atak wręcz głową.
    gdy: poSzarzy
    droga: Baran
    odPoziomu: 5
  # Rak, poziom 7 – Krok w Bok: przycisk darmowego ruchu o 2 metry po Akcji Ataku.
  - darmowe: inne
    nazwa: Krok w Bok
    opis: Po Akcji Ataku ruch o 2 metry po polach obok celu.
    droga: Rak
    odPoziomu: 7
  # Skorpion, poziom 1 – Tatuaż: z trucizną na dłoniach ataki bez broni zadają Obrażenia Fizyczne (do zaznaczenia w oknie ataku).
  - obrazenia: bezBroni
    typ: fizyczne
    zawsze: false
    droga: Skorpion
    odPoziomu: 1
  # Sokół, poziom 3 – Szybowanie: przycisk darmowego Podstawowego Ruchu po dwóch atakach dystansowych w turze.
  - darmowe: inne
    nazwa: Szybowanie
    opis: Po dwóch atakach dystansowych w tej turze Podstawowy Ruch.
    gdy: dwaAtakiDystansowe
    droga: Sokół
    odPoziomu: 3
  # Baran, poziom 3 – Barania Szarża: przy Szarży Brudne Sztuczki bez Reakcji (pozycja do zaznaczenia w pytaniu o koszt).
  - ulga: akcja
    nazwa: Brudne Sztuczki
    koszt: bezReakcji
    zawsze: false
    opis: Przy Szarży, tylko Odepchnięcie.
    droga: Baran
    odPoziomu: 3
  # Tygrys, poziom 3 – Pazury: ramka Potężnego Ataku podświetlona tylko w walce wręcz (warunek dla ramki).
  - reakcja: Potężny Atak
    gdy: walkaWrecz
    droga: Tygrys
    odPoziomu: 3
  # Tygrys, poziom 7 – Krwawy Zew: Krwawy Skok za Reakcję zamiast Akcji (pozycja kosztu w oknie ataku, zaznaczona sama
  # po dwóch Krwawych Skokach na różnych przeciwników w tej turze).
  - ulga: zdolnosc
    nazwa: Krwawy Skok
    koszt: reakcja
    zawsze: false
    gdy: dwaKrwaweSkoki
    opis: Po dwóch Krwawych Skokach na różnych przeciwników w tej turze.
    droga: Tygrys
    odPoziomu: 7
  # Wąż, poziom 3 – Pełna Pomoc: przycisk dodatkowej Interakcji po podaniu preparatu.
  - darmowe: inne
    nazwa: Pełna Pomoc
    opis: Gdy podajesz postaci preparat alchemiczny, akcja Interakcji.
    droga: Wąż
    odPoziomu: 3
  # Żmija, poziom 3 – Atak Żmii: przycisk darmowego Podstawowego Ruchu przy Ataku z Zaskoczenia.
  - darmowe: inne
    nazwa: Atak Żmii
    opis: Raz na turę, przy Ataku z Zaskoczenia, Podstawowy Ruch.
    gdy: razNaTure
    droga: Żmija
    odPoziomu: 3
  # Żmija, poziom 5 – Moment Słabości: przycisk Ataku Okazyjnego na liście reakcji (okno ataku, zużywa Reakcję).
  - reakcja: Moment Słabości
    atak: okazyjny
    opis: Gdy twój Atak zatruje przeciwnika, Atak Okazyjny przeciw niemu.
    gdy: poZatruciuCelu
    droga: Żmija
    odPoziomu: 5
  # Sokół, poziom 5 – Pikujący Sokół: przycisk Ataku Wręcz za Reakcję (nie jest Atakiem Okazyjnym), okno ataku z bronią białą.
  - reakcja: Pikujący Sokół
    atak: wrecz
    opis: Po dwóch atakach dystansowych w tej turze, Atak Wręcz na sąsiadującego przeciwnika.
    gdy: dwaAtakiDystansowe
    droga: Sokół
    odPoziomu: 5
  # Motyl, poziom 1 – Tatuaż: Pył kładziony na mapie trwa o 1 turę dłużej.
  - statystyka: czasPylu
    wartosc: 1
    droga: Motyl
    odPoziomu: 1
# Nazwy sytuacji: przełącznik przy zdolności na karcie włącza jej efekty z „zawsze: false”.
warunki:
  - warunek: tatuaż aktywny, bez akcji Ruchu od tej pory
    droga: Czapla
    odPoziomu: 3
  - warunek: pod działaniem maści
    droga: Rak
    odPoziomu: 1
  - warunek: pod działaniem maści
    droga: Żółw
    odPoziomu: 1
  - warunek: maść i Zasłona bez Tarczy
    droga: Żółw
    odPoziomu: 3
# Skrypty zdolności dróg Mazari (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Rak, poziom 3 – Chwyt Raka: Schwytanie z Brudnych Sztuczek zadaje też obrażenia z Przebić.
  - skrypt: pelneSchwytanie
    droga: Rak
    odPoziomu: 3
  # Czapla, poziom 7 – Przyczajona Czapla: atak wręcz na przeciwnika, który nie stoi obok, to atak z Zaskoczenia.
  - skrypt: przyczajonaCzapla
    droga: Czapla
    odPoziomu: 7
  # Salamandra, poziom 1 – Tatuaż: natarcie ciała Oliwą (pozycja na liście akcji, jak atut Tatuaż Mazari: Salamandra).
  - skrypt: salamandra
    droga: Salamandra
    odPoziomu: 1
  # Żaba, poziom 3 – Oplucie: obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    droga: Żaba
    odPoziomu: 3
  # Żmija, poziom 1 – Tatuaż: Ugryzienie zadaje obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    droga: Żmija
    odPoziomu: 1
  # Czapla, poziom 5 – Jedno Kłucie: bez obrażeń broni, Przebicia podwójnie, gdy atak omija cały Pancerz.
  - skrypt: jednoKlucie
    droga: Czapla
    odPoziomu: 5
  # Żaba, poziom 5 – Żabi Skok: Odrzucenie zaznaczone od razu, Przebicia przesuwają atakującego zamiast zwiększać obrażenia.
  - skrypt: zabiSkok
    droga: Żaba
    odPoziomu: 5
  # Żaba, poziom 7 – Żabie Wycofanie: karta ataku Żabiego Skoku ma przycisk „Oplucie” na cel.
  - skrypt: zabieWycofanie
    droga: Żaba
    odPoziomu: 7
  # Sokół, poziom 10 – Skrzydła: kilka broni miotanych w jednym Ataku (pozycje okna ataku z nazwami broni).
  - skrypt: skrzydla
    droga: Sokół
    odPoziomu: 10
  # Żółw, poziom 10 – Żółwia Przewaga: po chybionym ataku obrażenia równe Przebiciom w teście Obrony.
  - skrypt: zolwiaPrzewaga
    droga: Żółw
    odPoziomu: 10
  # Motyl, poziom 3 – Prószenie: atak z garścią Pyłu, „Nałóż” Pyłu na trafionym i obszar Pyłu na jego polu.
  - skrypt: proszenie
    droga: Motyl
    odPoziomu: 3
  # Motyl, poziom 7 – Taniec Motyla: atak na wszystkich w obszarach Pyłu w zasięgu broni (okno wskazuje ich samo).
  - skrypt: taniecMotyla
    droga: Motyl
    odPoziomu: 7
  # Salamandra, poziom 5 – Język Płomieni: test Walki Wręcz, linia 1 m za każde 2 sukcesy z Oliwą z tatuażu.
  - skrypt: jezykPlomieni
    droga: Salamandra
    odPoziomu: 5
  # Salamandra, poziom 10 – Wybuch: karta natarcia Oliwą ma przycisk „Połóż obszar” podstawowej Oliwy.
  # Salamandra, poziom 7 – Marsz Ognia: ruch obok przeciwników, gdy trwa natarcie Oliwą, daje kartę z „Nałóż” tej Oliwy na nich.
  - skrypt: marszOgnia
    droga: Salamandra
    odPoziomu: 7
  - skrypt: wybuchSalamandry
    droga: Salamandra
    odPoziomu: 10
  # Żaba, poziom 10 – Trujący Rzyg: test Alchemii z trucizną, stożek 1 m za każdy sukces.
  - skrypt: trujacyRzyg
    droga: Żaba
    odPoziomu: 10
  # Baran, poziom 7 – Rogi: w ataku bez broni pozycja okna ataku z obrażeniami równymi podwojonej Sile (tylko z Szarży).
  - skrypt: rogi
    droga: Baran
    odPoziomu: 7
  # Skorpion, poziom 1 – Tatuaż: trucizna na dłoniach („Nałóż na broń” pozwala wybrać dłoń, atak bez broni ją aktywuje).
  - skrypt: truciznaNaDlonie
    droga: Skorpion
    odPoziomu: 1
  # Skorpion, poziom 3 – Szczypce: trafienie bez broni aktywuje 2 dawki trucizny.
  - skrypt: szczypce
    droga: Skorpion
    odPoziomu: 3
  # Skorpion, poziom 7 – Żądło: atak z tej akcji aktywuje wszystkie dawki trucizny z dłoni.
  - skrypt: zadlo
    droga: Skorpion
    odPoziomu: 7
  # Skorpion, poziom 10 – Jednomierne nakładanie: trucizna nałożona na jedną dłoń trafia też na drugą.
  - skrypt: jednomierne
    droga: Skorpion
    odPoziomu: 10
  # Żmija, poziom 7 – Jad: atak, który dobija do 2 dawek tej samej trucizny na celu w turze, daje trzecią.
  - skrypt: jad
    droga: Żmija
    odPoziomu: 7
  # Poziom 6 – Wyostrzone Zmysły: pierwsza w turze aktywacja tatuażu liczy się jak Przygotowanie.
  - skrypt: wyostrzoneZmysly
    odPoziomu: 6
  # Rak, poziom 5 – Uścisk Raka: ostrzeżenie, gdy użyć w turze więcej razy niż poziomów Unieruchomienia nałożonych na wrogów.
  - skrypt: usciskRaka
    droga: Rak
    odPoziomu: 5
  # Żmija, poziom 10 – Gruczoły Jadowe: Ugryzienie z ostatnią trucizną zaznaczone także bez nakładania trucizny.
  - skrypt: gruczolyJadowe
    droga: Żmija
    odPoziomu: 10
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Rak, poziom 5 – Uścisk Raka: test Siły zamiast okna ataku; „Nałóż” zadaje 1 obrażenie Obuchowe za każdy sukces.
  - odPoziomu: 5
    droga: Rak
    nazwa: Uścisk raka
    obrazenia:
      - typ: obuchowe
        wartosc: 1
        rosnie: true
  # Rak, poziom 10 – Rozerwanie: „Nałóż” zadaje nieuniknione Obrażenia Fizyczne równe Sile, ostrzeżenie przy celu bez 2 poziomów Unieruchomienia.
  - odPoziomu: 10
    droga: Rak
    nazwa: Rozerwanie
    wymagaCelu: unieruchomienie
    wymagaPoziomu: 2
    obrazenia:
      - typ: fizyczne
        wartosc: 1
        naPoziom: sila
        nieuniknione: true
---
## Poziom 1 – Droga Mazari

Na tym poziomie wybierasz pierwszy Tatuaż Mazari z poniższej listy – wybierając go, wybierasz też swoją Drogę Mazari; wraz z kolejnymi poziomami poznasz zdolności przypisane do tej właśnie drogi.

*W Foundry: drogę wybierz w zakładce Archetyp z listy „Droga” przy typie. Wtedy na karcie zamiast tego poziomu pojawia się Tatuaż wybranej drogi, a na poziomach 3, 5, 7 i 10 kolejne zdolności tej drogi.*

## Poziom 2 – Szkolenie Mazari

Zawsze gdy dobywasz Preparatu Alchemicznego, który aktywuje Tatuaż Mazari, możesz go natychmiast użyć.

*W Foundry: po Dobyciu (przycisk „Dobycie” na liście akcji) wśród darmowych działań w zakładce Bitwa jest przycisk „Szkolenie Mazari: preparat”: wybierz preparat, a czat pokaże go z przyciskiem „Nałóż”, bez zużycia Akcji. Tego, czy dobyty był właśnie ten preparat i czy aktywuje tatuaż, system nie sprawdza.*

## Poziom 3 – Droga Mazari

Poznajesz kolejną umiejętność Drogi Mazari

*W Foundry: na karcie zamiast tego poziomu jest zdolność wybranej drogi z poziomu 3.*

## Poziom 4 – Nowy Tatuaż

Wybierz kolejny Tatuaż Mazari. Każdy Tatuaż Mazari zwiększa twoją Wytrzymałość o 2.

*W Foundry: nowy tatuaż przeciągnij z kompendium atutów (atuty „Tatuaż Mazari: …”) i w oknie atutu wpisz koszt 0 PD. Wytrzymałość na karcie rośnie sama o 2 za każdy Tatuaż Mazari: tatuaż twojej drogi i każdy atut „Tatuaż Mazari: …” (także Tatuaż Skorpiona).*

## Poziom 5 – Droga Mazari

Poznajesz kolejną umiejętność Drogi Mazari.

*W Foundry: na karcie zamiast tego poziomu jest zdolność wybranej drogi z poziomu 5.*

## Poziom 6 – Wyostrzone Zmysły

Gdy pierwszy raz w turze aktywujesz Tatuaż Mazari, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: w walce pierwsza w turze aktywacja tatuażu liczy się jak Przygotowanie, a czat o tym pisze. System widzi aktywację, gdy klikniesz „Nałóż” preparatu, który ją daje (maść albo mikstura na siebie, maść na innych przy Wężu), nałożysz truciznę przyciskiem „Nałóż na broń” w miejsce, które aktywuje tatuaż, albo użyjesz Tatuażu Salamandry czy Ropuchy. Pyłu Motyla system nie widzi.*

## Poziom 7 – Droga Mazari

Poznajesz kolejną umiejętność Drogi Mazari.

*W Foundry: na karcie zamiast tego poziomu jest zdolność wybranej drogi z poziomu 7.*

## Poziom 8 – Nowy Tatuaż

Wybierz kolejny Tatuaż Mazari. Gdy aktywujesz tatuaż za pomocą preparatu, otrzymujesz o 1 mniej zatrucia. Jeśli twój tatuaż aktywowany jest za pomocą trucizny, otrzymujesz o 1 mniej zatrucia od trucizn.

*W Foundry: nowy tatuaż dodaj tak jak na poziomie 4. Gdy klikasz „Nałóż” na sobie przy preparacie, który aktywuje twój tatuaż, system dolicza o 1 mniej Zatrucia. Mniejszego Zatrucia od trucizn przy tatuażu aktywowanym trucizną system nie liczy (pytanie do autora).*

## Poziom 9 – Alchemiczna Skóra

Za każdy aktywowany Tatuaż Mazari otrzymujesz 1 punkt Pancerza.

*W Foundry: Pancerz na karcie rośnie sam o 1 za każdy działający tatuaż. Tatuaż działa, póki na karcie jest efekt preparatu, który go aktywował (maść albo mikstura nałożona przyciskiem „Nałóż”, Tatuaż Salamandry, Tatuaż Ropuchy), albo trucizna leży w miejscu, które go aktywuje (broń, dłoń, usta). Preparat tylko z Zatruciem, bez efektu na karcie, i Pyłu Motyla system nie widzi.*

## Poziom 10 – Droga Mazari

Poznajesz ostatnią umiejętność Drogi Mazari.

*W Foundry: na karcie zamiast tego poziomu jest zdolność wybranej drogi z poziomu 10.*

## Droga – Baran

### Poziom 1 – Tatuaż

Zawsze gdy używasz maści bądź mikstury, możesz natychmiast wykonać darmową akcję Ruchu.

*W Foundry: na zakładce Bitwa, wśród darmowych działań, jest przycisk „Baran: Ruch”: nie zużywa Akcji i pisze w czacie. Żeton przesuwasz sam.*

### Poziom 3 – Barania Szarża

Gdy używasz Szarży, możesz wykonać darmową Brudną Sztuczkę Odepchnięcia.

*W Foundry: przy Szarży kliknij „Brudne Sztuczki” na liście reakcji i w pytaniu o koszt zaznacz „Barania Szarża (Baran): Darmowa”: przycisk nie zużyje Reakcji. Potem wybierz Odepchnięcie. Karta następnego ataku bez broni poda, o ile metrów przesunąć cel; żetony przesuwasz sam.*

### Poziom 5 – Z główki

Raz na Turę gdy wykonasz Szarżę, możesz w jej ramach wykonać darmowy atak wręcz (głową).

*W Foundry: wśród darmowych działań w zakładce Bitwa jest przycisk „Z główki”: otwiera okno ataku, które nie zużywa Akcji. Atakuj pięściami. Przycisk jest podświetlony, gdy twój żeton przebył w tej turze co najmniej 5 metrów (Szarża); linii prostej i tego, że to raz na turę, system nie sprawdza.*

### Poziom 7 – Rogi

Wykonujesz potężne uderzenie obiema dłońmi jednocześnie – ten atak może być wykonany tylko z Szarży. Zadaje obrażenia równe twojej podwojonej Sile.

*W Foundry: po Szarży zaatakuj pięściami. Pozycja „Rogi (Baran)” w oknie ataku zaznacza się sama, gdy twój żeton przebył w tej turze co najmniej 5 metrów, a karta ataku liczy obrażenia równe podwojonej Sile zamiast obrażeń pięści. Bez mapy zaznacz ją sam.*

### Poziom 10 – Rozpędzony Baran

Gdy działa na ciebie efekt mikstury lub maści, pierwsze użycie akcji Ruchu w każdej turze nie kosztuje cię akcji.

## Droga – Czapla

### Poziom 1 – Tatuaż

Zawsze gdy używasz dowolnego preparatu alchemicznego, do końca tury twoje ataki omijają tyle punktów Pancerza przeciwnika, ile masz poziomów Intelektu.

### Poziom 3 – Szyja Czapli

Zawsze gdy aktywujesz Tatuaż Czapli, zasięg twoich Ataków i Ataków Okazyjnych rośnie o 1 metr – ten bonus utrzymuje się do momentu wykonania akcji Ruchu.

*W Foundry: po aktywacji tatuażu zaznacz przy zdolności w zakładce Archetyp „tatuaż aktywny, bez akcji Ruchu od tej pory”, a po akcji Ruchu odznacz. Wtedy, gdy żetony stoją na mapie, okno ataku ostrzega o celu poza zasięgiem broni dopiero o 1 m dalej.*

### Poziom 5 – Jedno Kłucie

> **Jedno Kłucie **(akcja Ataku)
> Atak nie zadaje podstawowych obrażeń, za to jeśli omija cały Pancerz przeciwnika, twoje Przebicia zadają podwójne obrażenia.

*W Foundry: „Jedno Kłucie” na liście akcji otwiera okno ataku. Obrażenia broni spadają do 0. Gdy przebicie Pancerza broni i premii (np. Kolna, Precyzja) jest co najmniej równe Pancerzowi przeciwnika, karta ataku liczy Przebicia podwójnie i pisze o tym przy trafieniu.*

### Poziom 7 – Przyczajona Czapla

Twoje Ataki na przeciwników, z którymi nie sąsiadujesz, są Atakami z Zaskoczenia

*W Foundry: okno ataku wręcz ma pozycję „Atak z Zaskoczenia”. Gdy na mapie cel nie stoi obok ciebie (sięgasz go dłuższą bronią), pozycja jest zaznaczona sama, a cel broni się jak Zaskoczony: bez Uniku i Parowania, a gdy nie ma wolnej Reakcji, dostaje 1 obrażenie więcej. Bez żetonów na mapie zaznacz ją sam. Przy ataku dystansowym system tej zdolności nie stosuje; jeśli MG uzna, że działa, połóż celowi stan Zaskoczenie z HUD-u żetonu.*

### Poziom 10 – Majestat Czapli

Gdy twój tatuaż jest aktywny, dodaj poziom swojego Intelektu do wszystkich wykonywanych Ataków.

*W Foundry: okno ataku ma pozycję „Majestat Czapli (Czapla)” z kośćmi równymi Intelektowi. Zaznacz ją, gdy tatuaż jest aktywny.*

## Droga – Motyl

Wybierając tę drogę Mazari, rozpoczynasz grę z przedmiotem Maska Pylarza.

### Poziom 1 – Tatuaż

Tatuaż Motyla przyciąga do siebie unoszące się w powietrzu drobiny Pyłu, aktywując się w ich pobliżu. Na polu, na którym stoisz, i na polach, po których przejdziesz, Pył utrzymuje się o jedną rundę dłużej.

*W Foundry: obszar Pyłu, który kładziesz na mapie, trwa o jedną turę dłużej. Pył innej postaci, w którym stoisz albo przez który przechodzisz, przedłuża jej właściciel albo MG przyciskiem „+1 runda” w panelu „Obszary na mapie” (zakładka Bitwa). System przedłuża cały obszar, a nie tylko pola, po których przeszedłeś.*

### Poziom 3 – Prószenie

> **Prószenie **(akcja Ataku)
> W ramach tego Ataku Wręcz prócz uderzenia przeciwnika bierzesz też garść Pyłu, którą rzucasz w twarz trafionemu przeciwnikowi – natychmiast wywołując na nim efekt pyłu i pokrywając Pyłem pole, na którym się znajduje. Pył używany w ten sposób starcza na 4 Prószenia. Tej akcji możesz użyć również, aby rzucić pył na jedno wybrane sąsiadujące z tobą pole, nawet jeśli nie ma na nim żadnego przeciwnika – w ten sposób zużywasz jedną ze wspomnianych wyżej dawek Pyłu.

*W Foundry: kliknij „Prószenie” na liście akcji i wybierz Pył, gdy masz kilka. Okno ataku działa jak przy zwykłym Ataku Wręcz. Po trafieniu karta ataku ma przycisk „Nałóż” z efektem Pyłu na trafionym oraz przycisk „Połóż obszar”, który kładzie Pył na jedno pole: połóż go na polu przeciwnika. Bez wskazanego przeciwnika połóż obszar na wybranym polu obok siebie. System liczy Prószenia z każdym Pyłem osobno: co czwarte zmniejsza Ilość tego Pyłu w panelu Alchemii o 1 i pisze o tym w czacie. Prószenie bez ataku (Pył rzucony na puste pole obok) wykonaj tak samo z listy akcji, bez wskazanego przeciwnika: też się liczy.*

### Poziom 5 – Lot motyla

Potrafisz poruszać się po polach zajmowanych przez przeciwników – jeśli twój tatuaż jest aktywny, przeciwnicy są natychmiast dotknięci efektem pyłu.

*W Foundry: żeton przesuwasz sam, także przez pola przeciwników. Gdy tatuaż jest aktywny, zaznacz przeciwników, przez których pola przeszedłeś, i kliknij „Nałóż na zaznaczone” przy tym Pyle w panelu „Obszary na mapie” albo „Nałóż” na karcie, z której pochodzi Pył.*

### Poziom 7 – Taniec Motyla

**Taniec Motyla **(akcja Ataku)
W ramach tego Ataku Wręcz możesz zaatakować wszystkie pola pokryte Pyłem w twoim zasięgu. Wykonaj test Ataku, a następnie porównaj go z testami Obrony przeciwników, rozpatrując atak.

*W Foundry: kliknij „Taniec Motyla” na liście akcji i wybierz broń. System sam wskazuje jako cele przeciwników, którzy stoją w obszarach Pyłu na mapie w zasięgu tej broni (bez sojuszników), a okno ataku liczy jeden test na wszystkich. Karta ataku ma przyciski obrony przy każdym celu. Gdy nikt nie stoi w Pyle albo twojego żetonu nie ma na scenie, atak dotyczy celów, które wskazałeś sam.*

### Poziom 10 – Efekt Motyla

Gdy przeciwnik znajduje się pod wpływem Pyłu, efekt pyłu aktywuje się ponownie na początku następnej tury.

*W Foundry: na początku następnej tury przeciwnika, który jest pod wpływem twojego Pyłu, zaznacz jego żeton i kliknij jeszcze raz „Nałóż na zaznaczone” przy tym Pyle w panelu „Obszary na mapie”. Przycisk „Nałóż” na karcie rzutu drugi raz na tę samą postać nie zadziała. System tego nie przypomina.*

## Droga – Rak

### Poziom 1 – Tatuaż

Po każdym użyciu maści twoje przedramiona utwardzają się. Póki jej działanie trwa, mogą być twoją Tarczą – gdy używasz Zasłony lub Parowania bez tarczy, dodaj 2 punkty więcej do Obrony (podstawowy bonus wynosi 1, z tą zdolnością wynosi 3).

*W Foundry: gdy na postaci trwa efekt maści nałożony przyciskiem „Nałóż” z receptury, bez używanej tarczy Zasłona i Parowanie same dają po 2 punkty Obrony więcej. Maść użytą bez przycisku zaznaczasz przy zdolności w zakładce Archetyp (pole „pod działaniem maści”). Przy używanej tarczy (zaznaczonej w Ekwipunku) premia sama się wyłącza.*

### Poziom 3 – Chwyt Raka

Gdy użyjesz Brudnej Sztuczki Schwytania, zadajesz pełne Obrażenia od Ataku.

*W Foundry: gdy w Brudnych Sztuczkach wybierzesz Schwytanie, karta ataku liczy pełne obrażenia, także z Przebić, i ma przycisk „Nałóż: Unieruchomienie”.*

### Poziom 5 – Uścisk Raka

> **Uścisk raka** (akcja Ataku)
> Tego Ataku możesz użyć w turze raz za każdy poziom Unieruchomienia, który nałożyłeś na wrogów. Wykonaj test Siły – za każdy sukces zadajesz jeden punkt obrażeń Ogłuszających.

*W Foundry: zaznacz przeciwnika i kliknij „Uścisk raka” na liście akcji. Otworzy się okno testu Siły, a rzut zużyje Akcję. Karta testu ma przycisk „Nałóż”, który zadaje zaznaczonemu przeciwnikowi 1 obrażenie Obuchowe za każdy sukces. Strona pisze o obrażeniach Ogłuszających, a system liczy je jako Obuchowe (pytanie do autora). Gdy w tej turze użyłeś już Uścisku tyle razy, ile poziomów Unieruchomienia nałożyłeś na wrogów na tej scenie, system ostrzega (nie blokuje). Liczą się poziomy nałożone przyciskiem stanu na karcie twojego ataku; stanu nałożonego ręcznie z HUD-u żetonu system nie przypisuje tobie.*

### Poziom 7 – Krok w Bok

Zawsze gdy wykonasz Akcję Ataku, możesz poruszyć się po polach sąsiadujących z jej celem o 2 metry.

*W Foundry: wśród darmowych działań jest przycisk „Krok w Bok”: nie zużywa Akcji i pisze w czacie. Po Ataku przesuń żeton sam, o 2 metry po polach obok celu.*

### Poziom 10 – Rozerwanie

> **Rozerwanie **(reakcja)
> Gdy przeciwnik ma dwa poziomy Unieruchomienia, możesz użyć tej reakcji na początku swojej tury. Rozrywasz przeciwnika, zadając mu nieuniknione Obrażenia Fizyczne równe swojej Sile.

*W Foundry: zaznacz przeciwnika (klawisz T) i kliknij „Rozerwanie” na liście reakcji. System zużyje Reakcję, a karta w czacie ma przycisk „Nałóż”: przeciwnik dostaje nieuniknione Obrażenia Fizyczne równe twojej Sile, bez testu Obrony. Gdy wskazany przeciwnik nie ma 2 poziomów Unieruchomienia, system ostrzega, ale niczego nie blokuje. Tego, czy jest początek twojej tury, system nie sprawdza.*

## Droga – Salamandra

### Poziom 1 – Tatuaż

Potrafisz natrzeć swoje ciało Oliwą – na czas działania oliwy jej efekt wyzwala się zawsze, gdy ktoś cię zaatakuje bądź gdy ty kogoś zaatakujesz wręcz. Gdy twój Tatuaż jest aktywny, nie otrzymujesz obrażeń od Podpalenia.

*W Foundry: tatuaż jest na liście akcji. Po jego użyciu wybierz oliwę spośród receptur postaci. Przez 3 tury (do początku twojej trzeciej tury) okno ataku wręcz ma pozycję tej oliwy, a karta ataku pokazuje jej opis na każdym celu. Gdy ktoś cię zaatakuje, po twojej obronie czat pokazuje opis oliwy działającej na atakującego. Gdy receptura ma efekt nakładany, obie wiadomości mają przycisk „Nałóż”. Póki tatuaż działa, Podpalenie nie zadaje ci obrażeń na koniec tury.*

### Poziom 3 – Żywe Paliwo

Gdy nacierasz swoje ciało Oliwą, czas jej działania jest podwojony.

*W Foundry: efekt tatuażu na karcie postaci trwa 3 tury. Po natarciu się Oliwą kliknij przy nim plus trzy razy, żeby trwał 6 tur.*

### Poziom 5 – Język Płomieni

**Język Płomieni** (akcja Ataku)
W ramach tego ataku strząsasz z siebie płonącą oliwę na przeciwników przed sobą. Wykonaj test Walki Wręcz – za każde dwa sukcesy w tym teście wyrzucasz Oliwę, którą jesteś natarty, o jeden metr dalej w linii prostej od siebie, wyzwalając jej efekt na wszystkich postaciach w tym obszarze.

*W Foundry: kliknij „Język Płomieni” na liście akcji. Okno liczy test Walki Wręcz, a postać zużywa Akcję. Czat podaje długość linii (1 m za każde 2 sukcesy) i ma przyciski „Połóż obszar” i „Nałóż” z efektem oliwy, którą jesteś natarty (Tatuaż Salamandry). Połóż linię od swojego żetonu: żetony na niej zostaną zaznaczone, a „Nałóż na zaznaczone” wywoła na nich efekt oliwy. Efekt dotyczy wszystkich postaci w obszarze, także sojuszników; nikt nie broni się testem Obrony.*

### Poziom 7 – Marsz Ognia

Gdy twoje ciało jest natarte Oliwą, wyzwalasz efekt oliwy na każdym przeciwniku, obok którego się poruszasz.

*W Foundry: gdy w walce przesuniesz żeton, a trwa natarcie Oliwą z Tatuażu Salamandry, system sprawdza drogę żetonu na mapie. Jeśli przeszedłeś obok przeciwników, w czacie pojawia się karta z ich imionami i przyciskiem „Nałóż” efektu tej Oliwy na każdego z nich. Liczy się każde przesunięcie żetonu osobno; na mapie z heksami system tego nie sprawdza.*

### Poziom 10 – Wybuch

Gdy nacierasz swoje ciało Oliwą, możesz zdecydować, by efekt oliwy został wyzwolony w jej podstawowym obszarze.

*W Foundry: karta natarcia Oliwą (Tatuaż Salamandry) ma przycisk „Połóż obszar”. Połóż obszar Oliwy na swoim polu: żetony w środku zostaną zaznaczone, a „Nałóż na zaznaczone” na tej samej karcie wywoła na nich efekt oliwy. Gdy nie chcesz wybuchu, nie klikaj przycisku. Obszar zostaje na mapie przez czas Oliwy; w okienku przed położeniem możesz go skrócić.*

## Droga – Skorpion

### Poziom 1 – Tatuaż

Potrafisz nałożyć truciznę na gołe dłonie – jeśli to zrobisz, twoje ataki wręcz zadają Obrażenia Fizyczne.

*W Foundry: przycisk „Nałóż na broń” przy truciźnie w panelu Alchemii pozwala wybrać prawą albo lewą dłoń. Gdy dłoń ma truciznę, okno ataku bez broni ma pozycję tej trucizny i od razu zaznaczoną pozycję „Tatuaż (Skorpion)”, więc obrażenia ataku stają się Fizyczne. „Nałóż” trucizny na karcie ataku zużywa dawki z dłoni.*

### Poziom 3 – Szczypce

Twoje trafienia za pomocą gołych dłoni aktywują dwie dawki trucizny zamiast jednej.

*W Foundry: pozycja trucizny w oknie ataku bez broni aktywuje dwie dawki, a „Nałóż” trucizny na karcie ataku zużywa obie.*

### Poziom 5 – Natura Skorpiona

Gdy flankujesz przeciwnika (z Pełnej Flanki), twoje ataki zadają dodatkowe obrażenia równe liczbie dawek trucizny nałożonych na używaną broń lub dłoń.

*W Foundry: okno ataku ma pozycję „Natura Skorpiona”. Przy ataku z Pełnej Flanki (gdy żetony stoją na mapie, okno zaznacza wtedy samo pozycję „Flanka”) wpisz w niej liczbę dawek trucizny na broni albo dłoni, a obrażenia wzrosną o tyle. Liczbę dawek znajdziesz przy broni albo przy ataku bez broni w ramce Ataki.*

### Poziom 7 – Żądło

> **Żądło** (akcja Ataku)
> Ten atak, jeśli trafi, wyzwala wszystkie dawki Trucizny nałożone na użytą w nim dłoń.

*W Foundry: „Żądło” na liście akcji otwiera okno ataku. Atakuj bez broni: pozycja trucizny dłoni aktywuje wtedy wszystkie jej dawki, a „Nałóż” trucizny na karcie ataku zużywa je wszystkie. Gdy obie dłonie mają truciznę, zostaw zaznaczoną tylko pozycję dłoni, którą atakujesz.*

### Poziom 10 – Jednomierne nakładanie

Gdy nakładasz Truciznę na jedną z dłoni, druga jest traktowana tak, jakbyś nałożył na nią tę samą liczbę dawek trucizny.

*W Foundry: gdy nakładasz truciznę na jedną dłoń przyciskiem „Nałóż na broń”, druga dłoń dostaje tyle samo dawek tej trucizny.*

## Droga – Sokół

### Poziom 1 – Tatuaż

Gdy jesteś pod wpływem mikstur, twój wzrok wyostrza się – nie otrzymujesz kary do ataków dystansowych, gdy twój przeciwnik jest zasłonięty.

*W Foundry: gdy działa na ciebie mikstura, okno ataku dystansowego nie zaznacza samo „Przeszkody” za postacie na linii strzału i podpisuje, że to dzięki tatuażowi.*

### Poziom 3 – Szybowanie

Gdy wykonasz dwa ataki dystansowe w ciągu jednej tury, możesz wykonać Podstawowy Ruch.

*W Foundry: wśród darmowych działań jest przycisk „Szybowanie”: nie zużywa Akcji i pisze w czacie. W walce jest podświetlony po drugim ataku dystansowym w turze, aż go użyjesz; bez tego użycie tylko ostrzega. Żeton przesuń sam.*

### Poziom 5 – Pikujący Sokół

Jeśli wykonałeś w ciągu tury dwa ataki dystansowe, w ramach reakcji możesz wykonać Atak Wręcz na sąsiadującego przeciwnika.

*W Foundry: kliknij „Pikujący Sokół” na liście reakcji: otwiera okno ataku i zużywa Reakcję. Przycisk jest podświetlony po dwóch atakach dystansowych w tej turze. Do wyboru jest tylko broń biała i atak bez broni. To nie jest Atak Okazyjny, więc atuty działające przy Ataku Okazyjnym go nie wzmacniają. Okno ataku ostrzega, gdy cel nie stoi w zasięgu broni (żetony na mapie).*

### Poziom 7 – Pióra

Potrafisz wykorzystać pociski wbite w przeciwnika, by zwiększyć zadawane obrażenia. Za każdym razem, gdy trafisz przeciwnika atakiem dystansowym, zwiększasz obrażenia od kolejnych Ataków o 1.

*W Foundry: okno ataku ma pozycję „Pióra” z liczbą twoich trafień atakiem dystansowym w tej walce i dodaje 1 obrażenie za każde. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku. Liczbę możesz poprawić w oknie.*

### Poziom 10 – Skrzydła

Potrafisz wyrzucić kilka broni miotanych naraz w ramach jednego Ataku – za każdą dodatkową używaną broń otrzymujesz karę 2 kostek do testu Ataku. Możesz trzymać więcej niż jedną broń miotaną w jednej dłoni – każda musi być dobyta. Jeśli trafisz, zadajesz podstawowe obrażenia każdą użytą bronią, Przebicia traktuj jako dodatkowe obrażenia.

*W Foundry: gdy rzucasz bronią miotaną, okno ataku ma pozycję z nazwą każdej innej broni miotanej, którą trzymasz w ręku. Zaznacz te, którymi rzucasz: każda odejmuje 2 kości. Przy broni z liczbą w polu „Amunicja” wpisz też, ile sztuk leci. Po trafieniu karta ataku dolicza każdą broń osobno, z jej własnymi obrażeniami i Przebiciem Pancerza. Pancerz zmniejsza każdą pozycję osobno, a Przebicia liczą się raz. Rzucone bronie trafiają na listę „Rzucone”, a broń z liczbą w polu „Amunicja” traci tyle sztuk, ile poleciało. Stany i truciznę karta ataku liczy tylko z broni, którą atakujesz.*

## Droga – Tygrys

### Poziom 1 – Tatuaż

Podczas działania maści twoje palce utwardzają się – Ataki pięściami traktuj tak, jakby były atakami bronią Sieczną – jeśli taki atak zada przeciwnikowi co najmniej 5 punktów obrażeń, wywołuje Krwawienie.

*W Foundry: przy ataku bez broni zaznacz w oknie ataku „Tatuaż (Tygrys)”, gdy działa maść. Gdy atak zada co najmniej 5 obrażeń, karta ataku pokaże przycisk „Nałóż: Krwawienie”. Typ obrażeń pięści się nie zmienia.*

### Poziom 3 – Pazury

Gdy walczysz wręcz, możesz użyć reakcji Potężny Atak:

> **Potężny Atak** (reakcja)
> W ramach tej reakcji możesz przygotować potężny atak. Następny atak w tej turze zada dodatkowe obrażenia równe połowie poziomu twojej Siły (zaokrąglając w górę).

*W Foundry: „Potężny Atak” na liście reakcji zużywa Reakcję. Następny atak w tej turze ma pozycję Potężnego Ataku: obrażenia rosną o połowę Siły. W walce pozycja jest podświetlona tylko wtedy, gdy masz założoną broń białą albo żadnej.*

### Poziom 5 – Krwawy Skok

> **Krwawy Skok** (akcja Ataku)
> W ramach tego ataku możesz doskoczyć do przeciwnika odległego o liczbę metrów równą poziomowi Krwawienia, jaki ma na sobie.

*W Foundry: „Krwawy Skok” na liście akcji otwiera okno ataku. Żeton przesuń sam, najwyżej o tyle metrów, ile poziomów Krwawienia ma przeciwnik. System tego nie sprawdza.*

### Poziom 7 – Krwawy Zew

Gdy wykonasz dwa Krwawe Skoki (na różnych przeciwników) w ciągu jednej tury, możesz w ramach reakcji wykonać kolejny skok na kolejnego przeciwnika.

*W Foundry: okno ataku Krwawego Skoku ma pozycję kosztu „Krwawy Zew (Tygrys)”. W walce po dwóch Krwawych Skokach na różnych przeciwników w tej turze pozycja zaznacza się sama, a skok zużywa Reakcję zamiast Akcji. Przeciwnika rozpoznaje cel ataku (klawisz T).*

### Poziom 10 – Tygrysia Skóra

Za każdą nałożoną na siebie maść twoje obrażenia od ataków pięściami rosną o 1.

*W Foundry: okno ataku bez broni ma pozycję „Tygrysia Skóra”: wpisz, ile maści nałożyłeś na siebie, a system doda 1 obrażenie za każdą.*

## Droga – Wąż

### Poziom 1 – Tatuaż

Zawsze gdy używasz maści na innej postaci, twój tatuaż przesyca się nią, wyzwalając jej efekt również na tobie.

*W Foundry: gdy nakładasz maść innej postaci, kliknij w czacie także „Nałóż na siebie”.*

### Poziom 3 – Pełna Pomoc

Zawsze gdy podajesz postaci preparat alchemiczny, możesz wykonać Akcję Interakcji.

*W Foundry: wśród darmowych działań jest przycisk „Pełna Pomoc”: nie zużywa Akcji i pisze w czacie. Użyj go jako dodatkowej Interakcji po podaniu preparatu.*

### Poziom 5 – Bolesny Punkt

Gdy twój tatuaż jest aktywny, dodaj swój Intelekt do Obrażeń od wszystkich Ataków.

*W Foundry: okno ataku ma pozycję „Bolesny Punkt (Wąż)”, która dodaje obrażenia równe Intelektowi. Zaznacz ją, gdy tatuaż jest aktywny.*

### Poziom 7 – Śliskie Nakładanie

Gdy nakładasz na siebie Maść, wszyscy sąsiadujący z tobą sojusznicy otrzymują wynikające z niej bonusy na czas jednej tury.

*W Foundry: pokaż maść na czacie z panelu Alchemii, wskaż sojuszników obok siebie (klawisz T) i kliknij „Nałóż”, a dla siebie „Nałóż na siebie”. Po jednej turze usuń sojusznikom efekt z karty, bo system trzyma go tyle, ile trwa maść.*

### Poziom 10 – Medycyna Węża

Używane przez ciebie Maści i Mikstury nakładają o jeden mniej Zatrucia.

*W Foundry: gdy używasz maści albo mikstury, przycisk „Nałóż” na jej karcie dolicza celowi o 1 mniej Zatrucia.*

## Droga – Żaba

### Poziom 1 – Tatuaż

Zamiast nakładać truciznę, możesz wziąć ją do ust. Możesz wykonać trucizną tyle ataków dystansowych, ile dawek wziąłeś do ust. Te ataki są traktowane jak Ataki Wręcz, mają zasięg 10 metrów i gdy trafią zatruwają przeciwnika. Przebicia w tych atakach potraktuj jako obrażenia.

*W Foundry: przycisk „Nałóż na broń” przy truciźnie w panelu Alchemii pozwala wybrać usta. Dawki w ustach widać w ramce Ataki (zakładka Bitwa) przy ataku bez broni; kliknięcie w nie opróżnia usta. Atakuj bronią „Kły” z kompendium Broń: okno ataku ma wtedy pozycję trucizny z ust, atak sięga 10 metrów i zużywa jedną dawkę, także przy pudle, a „Nałóż” trucizny na karcie ataku zatruwa trafionego. Karta ataku dolicza obrażenia broni: zadaj tylko tyle, ile masz Przebić.*

### Poziom 3 – Oplucie

> **Oplucie** (reakcja)
> Tej reakcji możesz użyć w odpowiedzi na Atak przeciwnika. Spluwasz trzymaną w ustach trucizną w ramach Ataku Wręcz. Jeśli trafisz, aktywujesz truciznę, a Przebicia w tym ataku potraktuj jako obrażenia.

*W Foundry: „Oplucie” na liście reakcji otwiera okno ataku i zużywa Reakcję. Okno ma pozycję „Oplucie”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Atakuj pięściami albo bronią „Kły” z kompendium Broń. Gdy masz truciznę w ustach, okno ma jej pozycję, atak sięga 10 metrów i zużywa dawkę, a „Nałóż” trucizny na karcie ataku zatruwa trafionego.*

### Poziom 5 – Żabi Skok

> **Żabi Skok** (akcja Ataku)
> Odbijasz się od przeciwnika obiema nogami, odskakując w wybranym przez siebie kierunku. Przebicia w tym Ataku nie zadają dodatkowych obrażeń, za to za każde przebicie możesz poruszyć się o 1 metr – nawet przez pola zajmowane przez inne postaci.

*W Foundry: „Żabi Skok” na liście akcji otwiera okno ataku z zaznaczoną pozycją „Żabi Skok”. Karta ataku liczy obrażenia bez Przebić i pisze, o ile metrów możesz się przesunąć. Swój żeton przesuń sam.*

### Poziom 7 – Żabie Wycofanie

Zawsze gdy używasz Żabiego Skoku, możesz wykonać reakcję Oplucia na sąsiadującego przeciwnika.

*W Foundry: gdy cel Żabiego Skoku się obroni, karta ataku ma przycisk „Oplucie” na niego. Przycisk otwiera okno Oplucia i zużywa Reakcję, jak pozycja z listy reakcji. Czy cel stoi obok ciebie, system nie sprawdza; na innego przeciwnika użyj „Oplucia” z listy reakcji.*

### Poziom 10 – Trujący Rzyg

> **Trujący Rzyg** (akcja Ataku)
> Tej akcji możesz użyć tylko wtedy, gdy wziąłeś truciznę do ust i nie zużyłeś jeszcze żadnej dawki. Ten atak ma kształt stożka – wykonaj test Alchemii; za każdy sukces w tym teście zasięg stożka zwiększa się o jeden metr. Wszyscy w zasięgu tego ataku zostają zatruci trucizną, którą miałeś w ustach.

*W Foundry: kliknij „Trujący Rzyg” na liście akcji. Gdy masz truciznę w ustach, system bierze ją i po teście opróżnia usta; bez niej wybierasz truciznę spośród receptur. Okno liczy test Alchemii, a postać zużywa Akcję; sztuka trucizny nie ubywa, bo wziąłeś ją do ust wcześniej. Czat podaje długość stożka (1 m za każdy sukces) i ma przyciski „Połóż obszar” i „Nałóż”. Połóż stożek od swojego żetonu: żetony w środku zostaną zaznaczone, a „Nałóż na zaznaczone” wywoła na nich efekt trucizny. Gdy usta są puste albo zużyłeś już z nich dawkę, system ostrzega (nie blokuje).*

## Droga – Żmija

### Poziom 1 – Tatuaż

Zawsze gdy nakładasz Truciznę, możesz natychmiast wykonać Ugryzienie, czyli darmowy Atak Wręcz zębami. Przebicia w tym ataku potraktuj jako Obrażenia Fizyczne; jeśli uda ci się zadać choć jeden punkt obrażeń, aktywujesz nakładaną Truciznę.

*W Foundry: na zakładce Bitwa, wśród darmowych działań, jest przycisk „Ugryzienie”: otwiera okno ataku, które nie zużywa Akcji. Okno ma pozycję „Ugryzienie”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Atakuj pięściami albo bronią „Kły” z kompendium Broń; typ obrażeń zostaje taki, jaki ma broń. Okno ma też pozycję ostatnio nałożonej trucizny, zaznaczoną, gdy w tej turze nałożyłeś truciznę przyciskiem „Nałóż na broń” (inne trucizny są wtedy odznaczone); „Nałóż” trucizny na karcie ataku zatruwa trafionego jedną dawką i nie zużywa dawek z broni.*

### Poziom 3 – Atak Żmii

Raz na turę, gdy Atakujesz z Zaskoczenia, możesz w ramach Ataku wykonać Podstawowy Ruch.

*W Foundry: wśród darmowych działań jest przycisk „Atak Żmii”: nie zużywa Akcji i pisze w czacie. W walce jest podświetlony, dopóki nie użyjesz go w tej turze, a drugie użycie w turze tylko ostrzega. Użyj go przy Ataku z Zaskoczenia (tego system nie sprawdza) i przesuń żeton sam.*

### Poziom 5 – Moment Słabości

Zawsze gdy twój Atak zatruje przeciwnika, możesz wykonać przeciw niemu Atak Okazyjny.

*W Foundry: kliknij „Moment Słabości” na liście reakcji: otwiera okno Ataku Okazyjnego i zużywa Reakcję. Atuty działające przy Ataku Okazyjnym działają też tutaj. W walce przycisk się podświetla, gdy w tej turze nałożono z karty twojego ataku truciznę na przeciwnika (przycisk „Nałóż” przy truciźnie), a Ataku Okazyjnego jeszcze nie było. Obrażenia od zatrucia bez trucizny z broni się nie liczą.*

### Poziom 7 – Jad

Gdy w jednej turze nałożysz jednemu przeciwnikowi dwie dawki tej samej Trucizny, jest on traktowany tak, jakby otrzymał też trzecią.

*W Foundry: gdy atak dobija do dwóch dawek tej samej Trucizny na jednym przeciwniku w tej turze, pozycja trucizny w oknie ataku liczy też trzecią dawkę, a „Nałóż” dolicza jej Zatrucie. Trzecia dawka nie ubywa z broni. System liczy to tylko w walce, z przebiegu tury.*

### Poziom 10 – Gruczoły Jadowe

Możesz użyć Ugryzienia na początku każdej Tury – twój tatuaż przechowuje pozostałość ostatniej użytej trucizny.

*W Foundry: na początku każdej tury możesz użyć przycisku „Ugryzienie” wśród darmowych działań, także bez nakładania Trucizny. Okno ataku ma zaznaczoną pozycję ostatnio nałożonej trucizny (z tej walki), a „Nałóż” trucizny na karcie ataku zatruwa nią trafionego. Tego, że to początek tury, system nie sprawdza.*

## Droga – Żółw

### Poziom 1 – Tatuaż

Podczas działania maści otrzymujesz premię 1 kości do puli Obrony i 1 punkt Pancerza.

*W Foundry: przy zdolności w zakładce Archetyp zaznacz „pod działaniem maści”, póki maść działa. Wtedy pula Obrony ma 1 kość więcej, a otrzymane obrażenia Fizyczne i Obuchowe są mniejsze o 1.*

### Poziom 3 – Skorupa

Gdy używasz Zasłony bez Tarczy, twój bonus z Tatuażu podwaja się.

*W Foundry: przy zdolności w zakładce Archetyp zaznacz „maść i Zasłona bez Tarczy”, gdy działa maść, a ty zasłaniasz się bez Tarczy. Wtedy pula Obrony ma jeszcze 1 kość więcej, a otrzymane obrażenia Fizyczne i Obuchowe są mniejsze o kolejny 1. Odznacz pole, gdy przestajesz się zasłaniać.*

### Poziom 5 – Twardy jak skała

Twoje ataki Wręcz zadają jeden dodatkowy punkt obrażeń za każdy punkt Pancerza, jaki masz (nie wliczając punktów Pancerza ze zbroi).

*W Foundry: okno ataku wręcz ma pozycję „Twardy jak skała (Żółw)”: wpisz, ile masz punktów Pancerza spoza zbroi, a system doda tyle obrażeń.*

### Poziom 7 – Żółwie Tępo

Jeśli nie wykonasz akcji Ruchu w trakcie tury, jesteś traktowany tak, jakbyś wykonał akcję Zasłony.

*W Foundry: na zakładce Bitwa, wśród darmowych działań, jest przycisk „Żółwie Tępo”: Zasłona, która nie zużywa Akcji. W walce jest podświetlony w turze, w której nie użyłeś akcji Ruchu ani nie przesunąłeś żetonu; inaczej użycie tylko ostrzega.*

### Poziom 10 – Żółwia Przewaga

Zawsze gdy przeciwnik cię nie trafi, wykorzystujesz siłę jego ciosu, aby go uderzyć – zadaj mu obrażenia równe liczbie przebić w teście Obrony.

*W Foundry: gdy atak przeciwnika chybi, karta ataku pokazuje obrażenia Fizyczne równe twoim Przebiciom w teście Obrony (sukcesy obrony ponad sukcesy ataku) i przycisk „Zadaj obrażenia atakującemu”. Klika go atakujący albo MG, a Pancerz atakującego zmniejsza obrażenia jak zwykle. Działa po Obronie, Uniku i Parowaniu.*
