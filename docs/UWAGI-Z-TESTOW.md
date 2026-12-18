# Uwagi z testów do zrobienia

Uwagi zgłoszone po testach wersji 0.4.0. Są tu tylko rzeczy jeszcze niezrobione: po zrobieniu usuwamy wpis z listy.

Jak czytać wpisy:
- **pogrubiony początek**: co zgłoszono;
- **Gdzie** i **Zrzut**: miejsce na karcie albo opis zrzutu ekranu dołączonego do uwagi;
- **Stan w kodzie**: co wynika z przeczytanego kodu, bez sprawdzania w Foundry;
- **Decyzja użytkownika**: tak robimy;
- **Do ustalenia**: o to trzeba zapytać albo to sprawdzić przed zmianą.

## Kolejność prac

Limity bestii z Intuicją (8) robimy przy spisywaniu bestii. Formuły zaklęć (13) to osobna praca.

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
