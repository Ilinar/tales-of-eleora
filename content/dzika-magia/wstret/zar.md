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
obszar: { ksztalt: linia, metry: 2, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2, czeka: true }   # pas 3 m szeroki i 2 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy i o jedno pole szerszy z każdego boku
# Karta w czacie, gdy żeton porusza się w obszarze: każda postać dostaje ją raz.
skutkiObszaru:
  raz: true
  ruch:
    - efekt: true
---
Twoja niechęć materializuje się w formie rozżarzonych kawałków bazaltu – na czas trwania zaklęcia każdy kto porusza się w jego obszarze otrzymuje 2 poziomy Podpalenia.

**Wzmocnienie:** Każde wzmocnienie zaklęcia wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zwiększa zasięg zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż przed sobą pas szeroki na 3 pola i długi na 2 metry. Ustaw kursor na krawędzi swojego pola, od której pas ma się zacząć. Kółko myszy z wciśniętym Ctrl go obraca. Gdy żeton pierwszy raz porusza się w tym obszarze albo do niego wchodzi, czat pokazuje kartę z przyciskiem „Nałóż”: postać dostaje 2 poziomy Podpalenia. Każda postać dostaje tę kartę raz. Przy kolejnych ruchach w obszarze Podpalenie dodaje MG z HUD żetonu. Dłuższego czasu działania ze Wzmocnień pilnuje MG. Za każde Przesycenie system wydłuża pas o 1 metr i poszerza go o jedno pole z każdego boku.*

Źródło: Postać, część „Emanacje”.
