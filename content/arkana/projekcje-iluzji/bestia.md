---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Bestia
rodzajZaklecia: iluzji
poziom: 5
obszar: { ksztalt: kolo, metry: 2 }   # Bestia 2×2 m i jej sąsiedztwo: koło o promieniu 2 m wokół jej środka, bez wzrostu
# Karta w czacie dla postaci, która zaczyna turę w sąsiedztwie Bestii. Strona nie podaje rodzaju obrażeń: przyjęte Fizyczne.
skutkiObszaru:
  poczatekTury:
    - opis: Bestia atakuje tylko przeciwnika maga. Reakcja obronna neguje atak.
    - obrazenia: 5
      typ: fizyczne
---
Ta forma projekcji jest odpowiednikiem Zbrojnego z tym, że przypomina z wyglądu potężną bestię o wielkości 2×2 metry. Iluzoryczne ataki Bestii zadają 5 obrażeń

**Wzmocnienie:** Każde wzmocnienie zwiększa Trudność Zaklęcia o 1.

*W Foundry: słowo nie ma przycisku „Nałóż”. Bestia zajmuje 2 na 2 metry i działa jak Zbrojny. Kliknij „Połóż obszar” na karcie efektów i połóż koło o promieniu 2 metrów na środku Bestii: to jej sąsiedztwo. Gdy postać zaczyna turę w walce w tym kole, czat pokazuje kartę z przyciskiem „Nałóż”: 5 Obrażeń Fizycznych. Kliknij go tylko u przeciwnika maga, który nie użył reakcji obronnej. Strona nie podaje rodzaju tych obrażeń, więc przycisk przyjmuje Fizyczne; inny rodzaj MG wpisuje ręcznie. Żeby system liczył ją do Flanki i Osaczenia, postaw na mapie jej żeton: postać z dobytą bronią białą i z tym samym nastawieniem co mag. Bez żetonu zaznacz Flankę w oknie ataku. Trudność iluzji to 5 i o 1 więcej za każde Wzmocnienie. Kto chce się wyzwolić, najpierw zdaje test Percepcji o tej Trudności albo wchodzi w obszar iluzji, a potem rzuca Wyzwolenie z karty (Hart) przeciw tej samej Trudności; każdy sukces w tym teście obniża ją o 1. Trudności pilnuje MG.*

Źródło: Postać, część „Magia Arkanów”.
