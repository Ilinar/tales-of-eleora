---
typ: typ
nazwa: Elear
archetyp: Kawalerzysta
# Efekty nakładane przyciskiem „Nałóż” (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Osłanianie: Wierzchowiec dostaje premię twojej Zasłony do początku twojej następnej tury.
  - odPoziomu: 4
    nazwa: Osłanianie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
        naPoziom: zaslona
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
# Nazwy sytuacji: przełącznik przy zdolności na karcie włącza jej efekty z „zawsze: false”.
warunki:
  - warunek: dosiadasz Wierzchowca
    odPoziomu: 10
skrypty:
  # Poziom 8 – Przeszywające Pchnięcie: Atak Okazyjny na wszystkich na linii w zasięgu broni (podpowiedź z mapy).
  - skrypt: przeszywajacePchniecie
    odPoziomu: 8
  # Poziom 4 – Osłanianie: po Zasłonie przycisk „Nałóż” z efektem tego poziomu.
  - skrypt: poZaslonie
    odPoziomu: 4
  # Poziom 2 – Kopiejnik: kopia łamie się tylko przy 1 i 2 na k6 (przycisk rzutu na karcie ataku kopią).
  - skrypt: kopiejnik
    odPoziomu: 2
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 10 – Ciężka Kawaleria: zasięg broni kawaleryjskiej +1 m, gdy dosiadasz Wierzchowca (przełącznik przy zdolności).
  - statystyka: zasiegWrecz
    wartosc: 1
    rodzajBroni: kawaleryjska
    zawsze: false
    odPoziomu: 10
  # Poziom 9 – Morderczy Impet: przy ataku na cel z twoim Celowaniem +1 przebicia Pancerza za każdy metr w tej turze.
  - bron: penetracja
    wartosc: 1
    zawsze: false
    gdy: celCelowanie
    zaKazde: metryTura
    odPoziomu: 9
  # Poziom 1 – Na Wroga!: darmowe Celowanie przy Sterowaniu.
  - darmowe: celowanie
    opis: Gdy wykonujesz Sterowanie, na wybranego wroga.
    odPoziomu: 1
  # Poziom 7 – Przygotowanie do Natarcia: po Przygotowaniu następny Atak Okazyjny darmowy.
  - darmowe: atakOkazyjny
    opis: Pierwszy Atak Okazyjny po twoim Przygotowaniu.
    odPoziomu: 7
---
## Poziom 1 – Na Wroga!

Gdy wykonujesz Sterowanie, możesz położyć znaczniki Celowania na wybranym wrogu.

*W Foundry: wśród darmowych działań jest przycisk „Na Wroga!”. Po Sterowaniu zaznacz wroga klawiszem T i kliknij go: Celowanie bez zużycia Akcji. Strona nie mówi, ile znaczników wolno położyć: pytanie do autora. Do odpowiedzi kliknij raz.*

## Poziom 2 – Kopiejnik

Szansa na złamanie kopii spada – od tego momentu po ataku kopią rzuć kostką – tylko wyniki 1 i 2 powodują złamanie kopii.

*W Foundry: po trafieniu kopią karta ataku ma przycisk rzutu k6; od tego poziomu kopia łamie się tylko przy 1 albo 2. Złamaną kopię usuń z ekwipunku.*

## Poziom 3 – Taranowanie

> **Taranowanie** (akcja Ruchu)
> Używając tej akcji ruchu, wjeżdżasz w pierwszego napotkanego przeciwnika. Porusz się o Podstawowy Ruch Wierzchowca i wykonaj test sporny Sterowania przeciw Obronie przeciwnika, obok którego zakończyłeś ruch. Jeśli test się powiedzie, przeciwnik zostanie powalony, a twoje Przebicia będą obrażeniami Ogłuszającymi.

*W Foundry: przesuń żeton o Podstawowy Ruch Wierzchowca, wskaż przeciwnika obok (klawisz T) i kliknij „Taranowanie” na liście akcji. Otworzy się okno testu Sterowania z wybraną „Obroną celu”, a rzut zużyje Akcję. Przeciwnik broni się przyciskami na karcie w czacie. Gdy wygrasz, nałóż przeciwnikowi Powalenie z HUD-u żetonu, a Przebicia MG zapisuje mu jako obrażenia Ogłuszające.*

## Poziom 4 – Osłanianie

Gdy używasz Zasłony, twój Wierzchowiec otrzymuje taką samą premię do Obrony jak ty.

*W Foundry: zaznacz Wierzchowca i użyj Zasłony. Wiadomość o Zasłonie ma przycisk „Nałóż”: Wierzchowiec dostaje w oknie obrony tyle kości, ile wynosi twoja Zasłona, do początku twojej następnej tury.*

## Poziom 5 – Niepowstrzymana Szarża

> **Niepowstrzymana Szarża** (akcja Ruchu)
> Korzystając z tej akcji, musisz poruszać się w linii prostej; jeśli to zrobisz, możesz wykonać Atak Okazyjny przeciw jednemu z przeciwników, który znajdzie się na polach sąsiadujących z trasą twojego ruchu.

*W Foundry: kliknij „Niepowstrzymana Szarża” na liście akcji: zużywa to Akcję. Przesuń żeton sam w linii prostej, potem zaznacz przeciwnika obok trasy i kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 6 – Wyparowanie

Gdy twoje Parowanie się uda, możesz odrzucić przeciwnika o 1 metr za każde Przebicie.

*W Foundry: po udanym Parowaniu przesuń żeton przeciwnika sam o tyle metrów, ile Przebić miał test Parowania.*

## Poziom 7 – Przygotowanie do Natarcia

Po użyciu Przygotowania twój następny Atak Okazyjny będzie darmowy.

*W Foundry: wśród darmowych działań jest przycisk „Przygotowanie do Natarcia”: otwiera okno ataku i nie zużywa Reakcji. Użyj go zamiast pierwszego Ataku Okazyjnego po Przygotowaniu.*

## Poziom 8 – Przeszywające Pchnięcie

> **Przeszywające Pchnięcie** (reakcja Ataku Okazyjnego)
> Aby użyć tej reakcji, musisz używać broni kawaleryjskiej. Twoje Ataki zagrażają wszystkim w linii ataku w zasięgu twojej broni. Wykonaj test Ataku, a następnie porównaj wynik z wynikami testów Obrony przeciwników – jeśli twój wynik jest większy bądź równy, zadajesz pełne obrażenia trafionym przeciwnikom. Przebicia w tym teście są traktowane jako obrażenia.

*W Foundry: najpierw wskaż najbliższą postać w kierunku ataku, potem pozostałe na tej linii, i kliknij „Przeszywające Pchnięcie” na liście reakcji. Zużywa to Reakcję. Karta ataku porównuje twój wynik z Obroną każdego celu, a Przebicia zwiększają obrażenia jak przy zwykłym ataku. Okno ataku ostrzega, gdy broń nie jest kawaleryjska. Gdy żetony stoją na mapie, ostrzega też o celu poza linią albo poza zasięgiem broni i wymienia postacie na tej linii, których nie wskazałeś; ataku nie blokuje.*

## Poziom 9 – Morderczy Impet

Gdy atakujesz przeciwnika, na którym masz znacznik Celowania, twoja redukcja Pancerza zwiększa się o 1 za każdy przebyty w tej turze metr.

*W Foundry: przy ataku na przeciwnika z twoim znacznikiem Celowania okno ataku ma zaznaczoną pozycję „Morderczy Impet”: przebicie Pancerza rośnie o 1 za każdy metr, który żeton przebył w tej turze. Liczbę możesz poprawić w oknie.*

## Poziom 10 – Ciężka Kawaleria

Gdy dosiadasz Wierzchowca, wszystkie bronie kawaleryjskie mają o 1 metr większy zasięg.

*W Foundry: przy zdolności w zakładce Archetyp zaznacz „dosiadasz Wierzchowca”, gdy jedziesz konno. Wtedy, gdy żetony stoją na mapie, okno ataku bronią kawaleryjską ostrzega o celu poza zasięgiem dopiero o 1 m dalej. Zasięg zapisany przy broni się nie zmienia.*
