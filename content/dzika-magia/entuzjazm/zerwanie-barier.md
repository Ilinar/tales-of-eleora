---
# Emanacja złożona ze strony zasad: Entuzjazm powstaje z Radości i Gniewu, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Zerwanie Barier
rodzajZaklecia: swiatla
poziom: 3
wymaganaMoc:
  radosc: 2
  gniew: 1
# Zerwanie Barier: atrybut wybrany przy „Nałóż” o 1 poziom wyższy i o 1 więcej za każde Wzmocnienie, do końca tury.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - poziomAtrybutu: wybrany
      wartosc: 1
    - poziomAtrybutu: wybrany
      wartosc: 1
      rosnie: true
obszar: { ksztalt: stozek, metry: 1, zaPrzesycenie: 1 }   # stożek 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Wybierz jeden Atrybut – Każda postać w obszarze zaklęcia otrzymuje w nim 1 poziom do końca tury.

**Wzmocnienie:** Każde wzmocnienie powoduje że wybrany Atrybutu rośnie o kolejny poziom

**Przesycenie:** Każde wzmocnienie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 1 metr (jedno pole przed tobą). Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie, a potem wybierz atrybut w okienku (przy kilku celach naraz jeden dla wszystkich). Do końca twojej tury jest wyższy o 1 poziom i o 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień”), a karta sama przelicza to, co z niego wynika. Za każde Przesycenie (na stronie opisane słowem „wzmocnienie”) system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
