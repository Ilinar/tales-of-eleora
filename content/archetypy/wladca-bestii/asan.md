---
typ: typ
nazwa: Asan
archetyp: Władca Bestii
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), nie w twoich.
efekty:
  # Poziom 1 – Tratowanie (Komenda Ruchu): karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: Tratowanie
    odPoziomu: 1
  # Poziom 2 – Jedność w obronie: +2 do twojej Obrony po Przeczuciu, gdy dosiadasz Wierzchowca (do zaznaczenia).
  - pula: obrona
    wartosc: 2
    zawsze: false
    odPoziomu: 2
  # Poziom 3 – Wyczucie Sterowania: twoje Sterowanie w teście Biegania Wierzchowca (w jego oknie, zaznaczone po twoim Sterowaniu w tej rundzie).
  - pula: bieganie
    naPoziom: sterowanie
    zawsze: false
    gdy: poSterowaniu
    towarzysz: rzut
    odPoziomu: 3
  # Poziom 5 – Kopnięcie: Atak Wierzchowcem przy Sterowaniu.
  - komenda: atakBezLimitu
    nazwa: Kopnięcie
    koszt: darmowa
    opis: "Zawsze gdy używasz Sterowania, możesz wykonać Atak swoim wierzchowcem."
    odPoziomu: 5
  # Poziom 7 – Pęd: +1 kość do Ataków Wierzchowca za każde 2 metry w linii prostej.
  - pula: atak
    zaKazde: "metry w linii prostej"
    coIle: 2
    towarzysz: rzut
    odPoziomu: 7
  # Poziom 10 – Przedarcie: Ruszaj! albo Tratowanie w ramach Reakcji.
  - komenda: opis
    nazwa: Przedarcie
    koszt: reakcja
    opis: "Zawsze gdy w jednej turze ty i twój Towarzysz traficie tego samego przeciwnika, możesz w ramach reakcji wykonać akcję Ruszaj! bądź Tratowanie."
    odPoziomu: 10
# Efekty nakładane poziomów.
czasowy:
  # Poziom 6 – Z dwóch nóg: Ogłuszenie (Oszołomienie) przeciwnika trafionego drugi raz w turze.
  - odPoziomu: 6
    nazwa: Z dwóch nóg
    stany:
      - stan: oszolomienie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 6 – Z dwóch nóg: drugie trafienie towarzysza w tego samego przeciwnika w turze, wiadomość w czacie z „Nałóż”.
  - skrypt: zDwochNog
    odPoziomu: 6
---
*W Foundry: Bestiariusz nie ma jeszcze Wierzchowców. Do czasu ich opisania MG tworzy Wierzchowca jako nowego aktora typu „bestia” i wpisuje mu statystyki. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Tratowanie

> **Tratowanie** (Komenda Ruchu)
> W ramach tej Komendy Ruchu możesz wykonać Podstawowy Ruch swojego Wierzchowca – przechodząc po polach zajmowanych przez przeciwników. Wykonaj test Biegania Wierzchowca, a następnie porównaj go z testami Obrony przeciwników – jeśli twój wynik jest wyższy, możesz przejść po danym polu; jeśli nie, zatrzymujesz się na ostatnim wolnym polu, przez które przeszedłeś. Przebicia traktuj jako obrażenia.

*W Foundry: przycisk „Tratowanie” na liście akcji ogłasza Komendę w czacie. Test Biegania wykonaj z karty Wierzchowca, a test Obrony każdego przeciwnika z jego karty; Przebicia zadaj ręcznie.*

## Poziom 2 – Jedność w obronie

Gdy dosiadasz swojego Wierzchowca, użycie Przeczucia zwiększa twoją Obronę o 2 do początku twojej następnej tury.

*W Foundry: okno obrony ma pozycję „Jedność w obronie” (+2 kości). Zaznacz ją, gdy dosiadasz Wierzchowca i w tej rundzie użyłeś Przeczucia.*

## Poziom 3 – Wyczucie Sterowania

Gdy jedziesz podstawowym chodem, nie musisz wykonywać reakcji Sterowania; gdy ją wykonasz, możesz dodać swoją umiejętność Sterowanie do testów Biegania Wierzchowca.

*W Foundry: okno testu Biegania Wierzchowca ma pozycję „Wyczucie Sterowania (twoje imię)” z poziomem twojego Sterowania. W walce pozycja jest zaznaczona sama, gdy w tej rundzie użyłeś Sterowania albo Szybkiego sterowania z listy akcji; poza walką zaznacz ją sam. Reakcji Sterowania przy podstawowym chodzie system nie pilnuje.*

## Poziom 4 – Na grzbiet

Gdy użyjesz akcji Broń się!, a twój Wierzchowiec znajduje się na polu sąsiadującym z tobą, możesz go natychmiast dosiąść.

*W Foundry: system tego nie liczy. Przesuń żeton sam.*

## Poziom 5 – Kopnięcie

Zawsze gdy używasz Sterowania, możesz wykonać Atak swoim wierzchowcem.

*W Foundry: na liście akcji jest przycisk „Kopnięcie” (Komenda darmowa): otwiera okno ataku Wierzchowca. Użyj go po reakcji Sterowania.*

## Poziom 6 – Z dwóch nóg

Zawsze gdy dwa Ataki twojego Zwierzęcego Towarzysza trafią w danej turze jednego przeciwnika, zostaje on Ogłuszony.

*W Foundry: gdy twój Zwierzęcy Towarzysz drugi raz w turze trafi tego samego przeciwnika, czat o tym pisze i ma przycisk „Nałóż”: przeciwnik dostaje 1 poziom Oszołomienia do końca swojej tury (Ogłuszenie z opisu system traktuje jak Oszołomienie). Zasady nie mają stanu Ogłuszenie; pytanie do autora, czy chodzi o Oszołomienie. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*

## Poziom 7 – Pęd

Za każde dwa metry w linii prostej, które przebędzie twój Towarzysz, dodaj premię 1 kostki do wszystkich wykonywanych przez niego Ataków.

*W Foundry: okno ataku Wierzchowca ma pozycję „Pęd (twoje imię)”: wpisz w niej liczbę metrów przebytych w linii prostej, a system doda 1 kość za każde 2 metry.*

## Poziom 8 – Przygotowany Bieg

Po użyciu akcji Przygotowania do końca tury zasięg Podstawowego Ruchu twojego wierzchowca rośnie o poziom twojej Intuicji.

*W Foundry: system tego nie liczy. Przesuń żeton o dodatkowe metry sam.*

## Poziom 9 – Rozgniatanie

Zawsze gdy twoje Tratowanie się powiedzie, Powalasz wrogów.

*W Foundry: system tego nie liczy. Nałóż stan Powalenie na przeciwników ręcznie (HUD żetonu).*

## Poziom 10 – Przedarcie

> Zawsze gdy w jednej turze ty i twój Towarzysz traficie tego samego przeciwnika, możesz w ramach reakcji wykonać akcję Ruszaj! bądź Tratowanie.

*W Foundry: na liście akcji jest przycisk „Przedarcie” (reakcja Komendy): ogłasza je w czacie.*
