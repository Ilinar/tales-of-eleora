---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Nosiciel
rodzajZaklecia: umyslu
poziom: 4
wymaganaMoc:
  gniew: 3
  smutek: 1
# Nosiciel: „Nałóż” daje wybranej postaci znacznik zaklęcia. Na początku jej tury karta w czacie ma przycisk
# z 4 punktami Zatrucia dla każdej postaci w jej sąsiedztwie (2 więcej za każde Wzmocnienie dodaje MG).
skutkiObszaru:
  poczatekTuryEfektu:
    - opis: Zatrucie dostają postacie w sąsiedztwie Nosiciela. Każde Wzmocnienie dodaje 2 punkty Zatrucia.
      sasiedzi: true
    - obrazenia: 4
      typ: zatrucie
      sasiedzi: true
---
Wybierz jedną postać w odległości do 5 metrów od ciebie – od tej pory każdy kto znajduje się w jej sąsiedztwie otrzymuje 4 poziomy Zatrucia na początku jej tury.

**Podniesienie:** Każde wzmocnienie zwiększa zasięg zaklęcia o 1 metr.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa obrażenia poziom Zatrucia o 2.

*W Foundry: zaznacz wybraną postać i kliknij „Nałóż” na karcie Wyładowania: dostaje efekt zaklęcia. Na początku każdej jej tury w walce czat pokazuje kartę z przyciskiem „Nałóż” dla postaci, które stoją obok niej na mapie: 4 punkty Zatrucia. 2 punkty więcej za każde Wzmocnienie dopisuje MG. Gdy nikt nie stoi obok, karta nie przychodzi. Strona nie podaje czasu działania, więc koniec zaklęcia ustala MG. Zasięg z Podniesień (Przesyceń) sprawdza gracz.*

Źródło: Postać, część „Emanacje”.
