---
# Emanacja złożona ze strony zasad: Zwątpienie powstaje ze Smutku i Strachu, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Grzęzawisko Osłabienia
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  smutek: 3
  strach: 1
# Grzęzawisko Osłabienia: znacznik Osłabienia (bez limitu tur) na początku tury w Grzęzawisku i przy pierwszym wejściu w rundzie.
czasowy:
  tury: 0
  stany:
    - stan: oslabienie
obszar: { ksztalt: kolo, metry: 1 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte)
# Karta w czacie na początku tury w Grzęzawisku i przy wejściu do niego, raz na rundę walki.
skutkiObszaru:
  razWRundzie: true
  wejscie:
    - efekt: true
  poczatekTury:
    - efekt: true
---
Każda postać która zaczyna turę (lub po raz pierwszy w rundzie wchodzi) obszarze Grzęzawiska, otrzymuje jeden znacznik Osłabienia.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Wzmocnienie:** Każde wzmocnienie przesuwa postać o dodatkowe 2 metry.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Gdy postać zaczyna turę w walce w Grzęzawisku albo pierwszy raz w tej rundzie do niego wchodzi, czat pokazuje kartę z przyciskiem „Nałóż”: dostaje znacznik Osłabienia. Kolejne wejście w tej samej rundzie karty nie daje. Czy kolejny znacznik dodaje poziom Osłabienia, rozstrzyga MG. Efekt nie ma limitu tur: zdejmij go z karty, gdy Osłabienie minie. Trudności Wyzwolenia i dłuższego czasu działania ze Wzmocnień pilnuje MG. Drugie „Wzmocnienie” (przesunięcie postaci o 2 metry) pasuje do Ruchomych Piasków, więc system go nie stosuje (pytanie do autora). Wymagania stoją na stronie bez nagłówka „Wymagania:”. Strona podaje Poziom 2, a wymagania dają razem 4 punktów (3 Smutku i 1 Strachu), więc karta podpowie tę Emanację dopiero po przypisaniu jej do poziomu 4 lub wyższego (pytanie do autora).*

Źródło: Postać, część „Emanacje”.
