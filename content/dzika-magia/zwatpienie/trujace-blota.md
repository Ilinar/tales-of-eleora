---
# Emanacja złożona ze strony zasad: Zwątpienie powstaje ze Smutku i Strachu, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Trujące Błota
rodzajZaklecia: umyslu
poziom: 4
wymaganaMoc:
  smutek: 2
  strach: 2
# Trujące Błota: 2 punkty Zatrucia i 2 więcej za każde Wzmocnienie na początku tury na polu zaklęcia
# i przy pierwszym wejściu w rundzie.
czasowy:
  obrazenia:
    - typ: zatrucie
      wartosc: 2
    - typ: zatrucie
      wartosc: 2
      rosnie: true
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 1 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 1 m za Przesycenie
# Karta w czacie na początku tury na polu zaklęcia i przy wejściu na nie, raz na rundę walki.
skutkiObszaru:
  razWRundzie: true
  wejscie:
    - efekt: true
  poczatekTury:
    - efekt: true
---
Zamieniasz wybrany teren w Trudny Teren – każdy kto zaczyna turę (lub po raz pierwszy w rundzie wchodzi) na jedno z jego pól zostaje Zatruty z siłą 2.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę zatrucia o 2.

**Przesycenie:** Każde Przesycenie zaklęcia zwiększa obszar jego działania o jeden metr.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Gdy postać zaczyna turę w walce na polu zaklęcia albo pierwszy raz w tej rundzie na nie wchodzi, czat pokazuje kartę z przyciskiem „Nałóż”: dostaje 2 punkty Zatrucia i 2 więcej za każde Wzmocnienie, a pole „Ile razy” ma liczbę Wzmocnień. Kolejne wejście w tej samej rundzie karty nie daje. Trudny Teren zaznacza MG. Za każde Przesycenie system powiększa promień koła o 1 metr. Strona nie podaje czasu działania.*

Źródło: Postać, część „Emanacje”.
