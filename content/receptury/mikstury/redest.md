---
typ: "receptura"
nazwa: "Redest"
rodzaj: "mikstura"
poziom: 1
zatrucie: 0
cena: "20 g"
czasowy:
  tury: 0
  efekty:
    - statystyka: ruch
      wartosc: 1
# Koniec tury postaci z efektem Redestu, gdy się nie ruszyła: karta z przyciskiem „Nałóż: Rozkojarzenie” (na 1 turę).
skutkiObszaru:
  koniecTuryEfektuBezRuchu:
    - stan: rozkojarzenie
      tury: 1
---
Redest to napój traktowany jak używka przez panleorską młodzież – ma silne działanie pobudzające. Po użyciu zwiększa Podstawowy Ruch postaci o 1 metr. Jeśli w czasie jego działania postać nie poruszy się w swojej turze, zostaje Rozkojarzona do końca rundy.

Narzędzia: Zestaw Alchemiczny<br>Reagenty: Korzeń Redestu

*W Foundry: „Nałóż” na karcie mikstury daje +1 metr Ruchu do zdjęcia. Gdy postać z tym efektem kończy turę w walce, a jej żeton się nie przesunął i nie było akcji Ruchu, w czacie pojawia się karta z przyciskiem „Nałóż: Rozkojarzenie”. System nie ma chwili „koniec rundy”, więc Rozkojarzenie trwa do końca następnej tury postaci; zdejmij je wcześniej, jeśli runda się skończyła.*
