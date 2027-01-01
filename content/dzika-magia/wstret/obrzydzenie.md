---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Obrzydzenie
rodzajZaklecia: wplywu
poziom: 3
wymaganaMoc:
  gniew: 1
  smutek: 2
# Obrzydzenie: Zaskoczenie (bez limitu tur, strona nie podaje czasu) i 5 punktów Zatrucia oraz 3 więcej za każde Wzmocnienie.
czasowy:
  tury: 0
  stany:
    - stan: zaskoczenie
  obrazenia:
    - typ: zatrucie
      wartosc: 5
    - typ: zatrucie
      wartosc: 3
      rosnie: true
obszar: { ksztalt: stozek, metry: 1, zaPrzesycenie: 1, dla: przeciwnicy }   # stożek 1 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Wypluwasz toksyczne opary, które Zaskakują wszystkich przeciwników w obszarze zadając im 5 punktów Zatrucia.

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Zatrucia o 3.

**Podniesienie:** Podniesienie tego zaklęcia zwiększa obszar działania o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż stożek długi na 1 metr (jedno pole przed tobą). Ustaw kursor na swoim polu, bo stożek zaczyna się na polu obok. Kółko myszy z wciśniętym Ctrl go obraca. Przeciwnicy w obszarze staną się celami. „Nałóż” na tej samej karcie daje im Zaskoczenie i 5 punktów Zatrucia, a pole „Liczba Wzmocnień” jest już wypełnione. Zaskoczenie nie ma limitu tur, bo strona nie podaje czasu: zdejmij stan z karty, gdy minie. Za każde Przesycenie system wydłuża stożek o 1 metr.*

Źródło: Postać, część „Emanacje”.
