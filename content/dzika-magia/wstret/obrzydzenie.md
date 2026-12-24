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
---
Wypluwasz toksyczne opary, które Zaskakują wszystkich przeciwników w obszarze zadając im 5 punktów Zatrucia.

**Wzmocnienie:** Każde wzmocnienie zwiększa poziom Zatrucia o 3.

**Podniesienie:** Podniesienie tego zaklęcia zwiększa obszar działania o 1 metr.

*W Foundry: „Nałóż” na karcie Wyładowania daje zaznaczonym przeciwnikom w obszarze Zaskoczenie i 5 punktów Zatrucia, a pole „Ile razy” ma liczbę Wzmocnień. Zaskoczenie nie ma limitu tur, bo strona nie podaje czasu: zdejmij stan z karty, gdy minie. Obszar z Podniesień (Przesyceń) zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
