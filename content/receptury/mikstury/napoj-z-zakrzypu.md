---
typ: "receptura"
nazwa: "Napój z Zakrzypu"
rodzaj: "mikstura"
poziom: 1
zatrucie: 0
cena: "20 g"
# Napój z Zakrzypu: Krwawienie znika, a testy umiejętności Fizycznych mają karę 1 kości; strona nie podaje czasu kary.
czasowy:
  tury: 0
  efekty:
    - pula: atletyka
      wartosc: -1
    - pula: bronCiezka
      wartosc: -1
    - pula: walkaWrecz
      wartosc: -1
    - pula: akrobatyka
      wartosc: -1
    - pula: kradziez
      wartosc: -1
    - pula: ukrywanie
      wartosc: -1
    - pula: bronLekka
      wartosc: -1
    - pula: bieganie
      wartosc: -1
    - pula: plywanie
      wartosc: -1
    - pula: sterowanie
      wartosc: -1
  zdejmij:
    - stan: krwawienie
---
Wypicie tej mikstury zagęszcza krew, spowalnia ruchy i wprowadza w stan otumanienia. Postać, która ją wypiła, natychmiast zasklepia krwawiące rany i otrzymuje karę 1 kostki do wszystkich testów umiejętności Fizycznych.

Narzędzia: Kociołek<br>Reagenty: 10x Łodyga z Zakrzypu

*W Foundry: kliknij „Nałóż na siebie” albo „Nałóż” przy postaci, która pije, na karcie receptury w czacie: wszystkie Krwawienia znikają, a testy umiejętności Fizycznych (z Siły, Zręczności i Krzepy, także ataki bronią) mają kość mniej. Strona nie podaje, jak długo trwa kara, więc efekt nie ma limitu tur: usuń go z karty, gdy przestanie działać.*
