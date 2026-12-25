---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Żar
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  gniew: 1
  smutek: 1
# Żar: 2 poziomy Podpalenia (bez limitu tur, mija według zasad stanu).
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
      poziom: 2
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 1 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 1 m za Przesycenie
# Karta w czacie, gdy żeton porusza się w obszarze: każda postać dostaje ją raz.
skutkiObszaru:
  raz: true
  ruch:
    - efekt: true
---
Twoja niechęć materializuje się w formie rozżarzonych kawałków bazaltu – na czas trwania zaklęcia każdy kto porusza się w jego obszarze otrzymuje 2 poziomy Podpalenia.

**Wzmocnienie:** Każde wzmocnienie zaklęcia wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zwiększa zasięg zaklęcia o 1 metr.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Gdy żeton pierwszy raz porusza się w tym obszarze albo do niego wchodzi, czat pokazuje kartę z przyciskiem „Nałóż”: postać dostaje 2 poziomy Podpalenia. Każda postać dostaje tę kartę raz. Przy kolejnych ruchach w obszarze Podpalenie dodaje MG z HUD żetonu. Dłuższego czasu działania ze Wzmocnień pilnuje MG. Za każde Przesycenie system powiększa promień koła o 1 metr.*

Źródło: Postać, część „Emanacje”.
