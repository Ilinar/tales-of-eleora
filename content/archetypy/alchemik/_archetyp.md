---
typ: archetyp
nazwa: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Zawsze pod ręką: Preparat w ramach reakcji (przycisk na liście reakcji).
  - darmowe: preparatReakcja
    opis: Bez preparatów wymagających Ataku.
    odPoziomu: 2
  # Poziom 8 – Ofensywna Analiza: Intelekt do pierwszego Ataku po Analizie (pokazanej na czacie) w tej turze
  # i 1 kość za każde Przygotowanie po Analizie w tej rundzie.
  - pula: atak
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    gdy: pierwszyAtakPoAnalizie
    odPoziomu: 8
  - pula: atak
    wartosc: 1
    zaKazde: przygotowaniaPoAnalizie
    nazwa: Ofensywna Analiza
    zawsze: false
    gdy: pierwszyAtakPoAnalizie
    odPoziomu: 8
  # Poziom 4 – Analiza: Intelekt do Obrony przeciw wybranemu przeciwnikowi (pozycja okna obrony do zaznaczenia).
  - pula: obrona
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    odPoziomu: 4
  # Poziom 10 – Arcyalchemia: karta Alchemii w Oknie przypomina, że każdy preparat to dwie sztuki.
  - okno: arcyalchemia
    odPoziomu: 10
  # Poziom 7 – Wycofanie: przycisk darmowego ruchu o 2 metry po Preparacie.
  - darmowe: inne
    opis: Po użyciu Preparatu Alchemicznego ruch o 2 metry, bez Ataków Okazyjnych.
    gdy: poPreparacie
    odPoziomu: 7
---
## Poziom 1 – Receptura testowa

Każdego dnia możesz z resztek przygotować jedną znaną sobie recepturę Pierwszego Poziomu – powstały w ten sposób przedmiot alchemiczny musi zostać użyty tego samego dnia. (Ta zdolność działa tylko w trakcie aktywnej gry – jeśli gracze mają przerwę między sesjami, postać może użyć jednej receptury raz na tydzień.)

*W Foundry: raz dziennie zwiększ o 1 pole Ilość przy jednej znanej recepturze 1 poziomu w panelu Alchemii (zakładka Bitwa) i zużyj tę sztukę tego samego dnia. Terminu system nie pilnuje.*

## Poziom 2 – Zawsze pod ręką

Możesz użyć Preparatu w ramach reakcji (za wyjątkiem preparatów wymagających Ataku).

*W Foundry: na liście reakcji jest przycisk „Zawsze pod ręką”. Wybierz w nim recepturę z karty (bez Pyłów, Petard i Rac, bo wymagają Ataku; Cień od poziomu 2, Bomba Dymna, może wybrać też Pył), a postać zużyje Reakcję. Gdy na karcie jest wpisana liczba sztuk, spada o 1. Czat pokazuje opis preparatu i przycisk „Nałóż”, jeśli receptura ma efekt. Sam zdecyduj, na kogo działa preparat.*

## Poziom 3 – Czeladnicza Receptura

Twoja Receptura Testowa może być Drugiego Poziomu.

*W Foundry: w Recepturze testowej możesz teraz zwiększać Ilość receptur do 2 poziomu.*

## Poziom 4 – Analiza

Po wykonaniu Przygotowania możesz wybrać jednego przeciwnika – dodaj Intelekt do testów Obrony przeciwko niemu. Nie możesz wybrać dwukrotnie tego samego przeciwnika.

*W Foundry: po Przygotowaniu wybierz przeciwnika i pokaż Analizę na czacie (ikona przy zdolności w zakładce Archetyp). Okno obrony ma pozycję „Analiza” (tyle kości, ile masz Intelektu). Jeśli przed pokazaniem wskażesz przeciwnika klawiszem T, system go zapamięta do końca walki: gdy ten przeciwnik cię zaatakuje, okno obrony samo zaznaczy pozycję „Analiza”, a wybór tego samego przeciwnika drugi raz wywoła ostrzeżenie. Liczy się ostatni wybrany przeciwnik.*

## Poziom 5 – Druga Receptura

Od tej pory, tworząc Receptury Testowe, możesz wykonać 2 zamiast jednej.

*W Foundry: w Recepturze testowej zwiększ Ilość dwóch receptur o 1 albo jednej o 2.*

## Poziom 6 – Mistrzowska Receptura

Twoja Receptura Testowa może być Trzeciego Poziomu.

*W Foundry: w Recepturze testowej możesz teraz zwiększać Ilość receptur do 3 poziomu.*

## Poziom 7 – Wycofanie

Zawsze po użyciu Preparatu Alchemicznego możesz poruszyć się o 2 metry. Ten ruch nie prowokuje Ataków Okazyjnych.

*W Foundry: wśród darmowych działań w zakładce Bitwa jest przycisk „Wycofanie”: nie zużywa Akcji i pisze w czacie. Użyj go po Preparacie i przesuń żeton o 2 metry sam. Za ten ruch nikt nie wykonuje Ataku Okazyjnego. W walce przycisk jest podświetlony po każdym Preparacie w tej turze (rzut, natarcie, podanie, trucizna, Mina), aż go użyjesz; bez Preparatu użycie tylko ostrzega.*

## Poziom 8 – Ofensywna Analiza

Gdy używasz Analizy, dodaj swój Intelekt do następnego ataku w tej turze. Każde kolejne użycie Przygotowania doda 1 kość do tego Ataku do końca rundy.

*W Foundry: pokaż Analizę na czacie (ikona przy zdolności w zakładce Archetyp). Pierwszy Atak po niej w tej turze ma zaznaczoną pozycję „Ofensywna Analiza” (tyle kości, ile masz Intelektu). Druga pozycja z dopiskiem „Ofensywna Analiza” daje 1 kość za każde Przygotowanie po Analizie w tej rundzie i też zaznacza się sama.*

## Poziom 9 – Eksperymentalna Receptura

Twoja Receptura Testowa może być Czwartego Poziomu.

*W Foundry: w Recepturze testowej możesz teraz zwiększać Ilość receptur do 4 poziomu.*

## Poziom 10 – Arcyalchemia

Zawsze gdy przygotowujesz preparat alchemiczny, zamiast jednej sztuki tworzysz dwie.

*W Foundry: gdy przygotujesz preparat, zwiększ jego Ilość w panelu Alchemii (zakładka Bitwa) o 2 zamiast o 1. Karta Alchemii z okna „Praca” też o tym przypomina.*
