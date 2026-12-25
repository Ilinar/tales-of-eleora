---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Popiół
rodzajZaklecia: umyslu
poziom: 4
wymaganaMoc:
  gniew: 2
  smutek: 2
# Popiół: 3 obrażenia Ogłuszające (w systemie typ obuchowe) dla każdego, kto zaczyna turę w obszarze.
czasowy:
  obrazenia:
    - typ: obuchowe
      wartosc: 3
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 2 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 2 m za Przesycenie
# Karta w czacie na początku tury postaci, która stoi w popiele.
skutkiObszaru:
  poczatekTury:
    - efekt: true
---
Twoja Pogarda przybiera postać wybuchu gęstego popiołu który opada na wszystko dookoła. Obszar zaklęcia staje się Ciemnością, a każdy kto rozpoczyna turę w jego obszarze otrzymuje 3 Obrażenia Ogłuszające.

**Wzmocnienie:** Podniesienie tego zaklęcia zwiększa poziom Ciemności o 1.

**Podniesienie:** Każde wzmocnienie zwiększa zasięg zaklęcia o 2 metr.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Gdy postać zaczyna turę w walce w tym obszarze, czat pokazuje kartę z przyciskiem „Nałóż”: dostaje 3 obrażenia Ogłuszające. Karta przychodzi na początku każdej jej tury w popiele. Ciemność w obszarze zaznacza MG. Za każde Przesycenie system powiększa promień koła o 2 metry. Wyższy poziom Ciemności stosuje MG. W opisach Ciemności i zasięgu strona zamieniła słowa „wzmocnienie” i „podniesienie” (pytanie do autora).*

Źródło: Postać, część „Emanacje”.
