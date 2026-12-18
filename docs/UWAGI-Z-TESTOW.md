# Uwagi z testów do zrobienia

Uwagi zgłoszone po testach wersji 0.4.0. Są tu tylko rzeczy jeszcze niezrobione: po zrobieniu usuwamy wpis z listy.

Jak czytać wpisy:
- **pogrubiony początek**: co zgłoszono;
- **Gdzie** i **Zrzut**: miejsce na karcie albo opis zrzutu ekranu dołączonego do uwagi;
- **Stan w kodzie**: co wynika z przeczytanego kodu, bez sprawdzania w Foundry;
- **Decyzja użytkownika**: tak robimy;
- **Do ustalenia**: o to trzeba zapytać albo to sprawdzić przed zmianą.

## Kolejność prac

Numery to wpisy z listy poniżej. Jedna partia to jedna praca: zmiany, testy, sprawdzenie i commit.

3. **Plemię i stan:** wybór z listy (17).
4. **Doświadczenie:** automatyczne naliczanie kosztu PD (18). Po archetypach, bo liczy też ich koszt.

Poza partiami: limity bestii z Intuicją (8) przy spisywaniu bestii, formuły zaklęć (13) jako osobna praca po poprawkach.

## C. Karta bestii (`templates/actor/bestia.hbs`)

8. **Limity na turę rosnące z Intuicją.**
   - Zrzut 1: linia „Dostępne działania: Atak, Ruch i Atak Okazyjny (Intelekt 1).” Zgłaszającemu podoba się, że lista
     zmienia się ze wzrostem Intelektu.
   - Zrzut 2: ramka „LIMITY NA TURĘ” z polami Akcje 2 i Reakcje 1. Pomysł: niech ona rośnie z Intuicją, tak jak
     działania z Intelektem.
   - Stan w kodzie: oba limity MG wpisuje ręcznie.
   - **Decyzja użytkownika:** odłożone do czasu spisywania bestii. To nowa zasada; powinna być w podręczniku, ale bestie
     nie są tam jeszcze przepisane.

## D. Przedmioty i efekty

13. **Formuły zaklęć: osobna praca, po poprawkach z tej listy.** W magii arkanicznej i podobnych efekt zależy od
    poprzednich elementów formuły, więc system musi umieć je odczytać.
    - **Decyzja użytkownika:** składanie formuł można przygotować niezależnie od zmian, które autor wprowadza w magii.
      Liczby (Poziomy, Trudności) muszą dać się łatwo podmienić, gdy przyjdą nowe zasady.

## E. Czytelność i wygoda karty

17. **Rysopis: wybór plemienia z listy**, jak w Pathfinderze: klikasz plemię i wybierasz z pozycji w kompendium.
    - Stan w kodzie: plemię trzeba przeciągnąć na kartę. Tak samo działa Stan, więc warto zmienić oba.

## F. Doświadczenie (PD)

18. **Automatyczne naliczanie kosztu**, jak w systemie Imperium Maledictum: przy tworzeniu i rozwijaniu postaci karta
    od razu dolicza koszt każdej umiejętności, jej poziomu i talentu. Obok jest zakładka na ręczne poprawki, np.
    „trening z mistrzem Intuicji −20”, które zmieniają tylko liczbę wydanych PD.
    - Stan w kodzie: wydatki wpisuje się ręcznie; karta pokazuje wyliczony koszt archetypów, typów i stanu, ale nie
      odejmuje go od dostępnych PD (`templates/actor/pd.hbs`, `module/rules/pochodne.mjs`).
    - Wiąże się z kreatorem postaci (etap 6).
    - Wydatków wpisanych wcześniej ręcznie nie trzeba przenosić, bo nie ma jeszcze istniejących postaci.
