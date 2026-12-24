---
typ: typ
nazwa: Psubrat
archetyp: Władca Bestii
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 5 – Rozszarpanie: przeciwnik Unieruchomiony przez psa zaczyna Krwawić (przycisk na karcie Komendy).
  - odPoziomu: 5
    nazwa: Rozszarpanie
    wymagaCelu: unieruchomienie
    stany:
      - stan: krwawienie
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), nie w twoich.
efekty:
  # Poziom 1 – Przytrzymanie (reakcja): karta w czacie, a w oknie ataku psa Unieruchomienie do zaznaczenia.
  - komenda: opis
    nazwa: Przytrzymanie
    koszt: reakcja
    odPoziomu: 1
  - stan: unieruchomienie
    zawsze: false
    towarzysz: rzut
    odPoziomu: 1
  # Poziom 5 – Rozszarpanie (reakcja): karta w czacie.
  - komenda: opis
    nazwa: Rozszarpanie
    koszt: reakcja
    odPoziomu: 5
  # Poziom 6 – Wystawienie: +2 kości do twojego Ataku na przeciwnika Unieruchomionego przez psa (zaznacza się samo).
  - pula: atak
    wartosc: 2
    zawsze: false
    gdy: celUnieruchomionyPrzezTowarzysza
    odPoziomu: 6
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Karcenie: atak na towarzysza z twoją Komendą Broń się daje na karcie przycisk twojego Ataku Okazyjnego.
  - skrypt: karcenie
    odPoziomu: 4
  # Poziom 8 – Przygotowany Atak: trafienie towarzysza po twoim Przygotowaniu w tej turze daje przycisk twojego Ataku
  # Okazyjnego na trafionego.
  - skrypt: przygotowanyAtak
    odPoziomu: 8
  # Poziom 7 – Osaczenie: przeciwnik, którego flankujesz z towarzyszem z Pełnej Flanki, jest Osaczony (−2 do jego Obrony).
  - skrypt: osaczenieZTowarzyszem
    odPoziomu: 7
  # Poziom 10 – Gotowość!: po akcji Kleszcze oba ataki trafiły tego samego przeciwnika, to liczy się jak Przygotowanie.
  - skrypt: gotowosc
    odPoziomu: 10
---
*W Foundry: Psiego Towarzysza weź z kompendium Bestiariusz, z folderu Psowate. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Przytrzymanie

> **Przytrzymanie** (reakcja)
> Możesz wykonać tę reakcję, aby następny Atak twojego Psiego Towarzysza Unieruchomił przeciwnika.

*W Foundry: przycisk „Przytrzymanie” na liście akcji (reakcja Komendy) ogłasza je w czacie. Okno ataku psa ma pozycję „Przytrzymanie (twoje imię)”: zaznacz ją, a po trafieniu kliknij na karcie ataku „Nałóż: Unieruchomienie” (przy ustawieniu „System nakłada sam” stan nakłada się sam).*

## Poziom 2 – Podmiana

Po użyciu Przeczucia, gdy twój towarzysz znajduje się na polu sąsiadującym z tobą, możesz natychmiast zamienić się z nim miejscami.

*W Foundry: system tego nie liczy. Zamień żetony miejscami sam.*

## Poziom 3 – Goń!

Zawsze gdy wykonujesz akcję Ruchu lub Ataku albo reakcję Ataku Okazyjnego, możesz poruszyć swojego Psiego Towarzysza o 2 metry.

*W Foundry: system tego nie liczy. Przesuń żeton psa sam.*

## Poziom 4 – Karcenie

Po użyciu komendy Broń się przeciwnik, który atakuje twojego Psiego Towarzysza, prowokuje Atak Okazyjny.

*W Foundry: gdy ktoś zaatakuje Psiego Towarzysza, na którym działa twoja Komenda Broń się, karta ataku po obronie ma przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to twoją Reakcję. Okno Ataku Okazyjnego ostrzega, gdy atakujący stoi poza zasięgiem twojej broni (żetony na mapie).*

## Poziom 5 – Rozszarpanie

> **Rozszarpanie** (reakcja)
> Tej reakcji możesz użyć tylko na początku swojej tury, jeśli twój Psi Towarzysz unieruchamia przeciwnika za pomocą Przytrzymania – przeciwnik zaczyna Krwawić.

*W Foundry: wskaż przeciwnika (klawisz T) i kliknij „Rozszarpanie” na liście akcji (reakcja Komendy). Karta w czacie ma przycisk „Nałóż”, który daje mu 1 poziom Krwawienia. Gdy wskazany przeciwnik nie jest Unieruchomiony, system ostrzega (nie blokuje). Czy unieruchomił go właśnie twój pies Przytrzymaniem i czy to początek twojej tury, system nie sprawdza.*

## Poziom 6 – Wystawienie

Gdy atakujesz Przytrzymanego przeciwnika, otrzymujesz premię 2 kostek do trafienia.

*W Foundry: okno ataku ma pozycję „Wystawienie” (+2 kości). Zaznacza się sama, gdy cel ma stan Unieruchomienie nałożony przez twojego Zwierzęcego Towarzysza przyciskiem stanu na karcie jego ataku. Stan nałożony ręcznie z HUD-u żetonu się nie liczy: wtedy zaznacz pozycję sam.*

## Poziom 7 – Osaczenie

Jeśli ty i twój Psi Towarzysz flankujecie przeciwnika (jesteście na Pełnej Flance), zostaje on Osaczony.

*W Foundry: gdy na mapie ty i twój Psi Towarzysz stoicie przy przeciwniku naprzeciw siebie (Pełna Flanka), okno obrony tego przeciwnika ma zaznaczoną karę Osaczenia (2 kości mniej). Bez żetonów na mapie nałóż mu stan Osaczenie ręcznie (HUD żetonu).*

## Poziom 8 – Przygotowany Atak

Po użyciu Przygotowania, do końca tury, gdy twój Psi Towarzysz trafi przeciwnika za pomocą Ataku lub Przytrzymania, możesz wykonać Atak Okazyjny przeciw temu przeciwnikowi – jeśli ten przeciwnik jest w twoim zasięgu.

*W Foundry: gdy po twoim Przygotowaniu w tej turze Psi Towarzysz trafi przeciwnika Atakiem z karty, karta ma przy celu przycisk „Atak Okazyjny” z nazwą tej zdolności. Zużywa to twoją Reakcję. Okno Ataku Okazyjnego ostrzega, gdy przeciwnik stoi poza zasięgiem twojej broni (żetony na mapie). Po Przytrzymaniu użyj zwykłego przycisku broni.*

## Poziom 9 – Krwawa Pogoń

Jeśli w zasięgu Podstawowego Ruchu twojego Psiego Towarzysza znajduje się Krwawiący przeciwnik, twoja zdolność Goń! pozwala ci poruszyć twojego Psiego Towarzysza o 4 metry.

*W Foundry: system tego nie liczy. Przesuń żeton psa sam.*

## Poziom 10 – Gotowość!

> Gdy używasz akcji Kleszcze i oba wykonane ataki trafią przeciwnika, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: gdy po akcji Kleszcze z listy akcji ty i towarzysz traficie tego samego przeciwnika, czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*
