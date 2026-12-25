---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Wulkan
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  gniew: 5
  smutek: 1
# Wulkan: 5 Obrażeń Fizycznych i Podpalenie (bez limitu tur, mija według zasad stanu) na początku tury na polu Wulkanu
# i przy każdym wejściu na nie (raz na ruch).
czasowy:
  tury: 0
  stany:
    - stan: podpalenie
  obrazenia:
    - typ: fizyczne
      wartosc: 5
obszar: { ksztalt: kolo, metry: 1, zaPrzesycenie: 2 }   # strona nie podaje rozmiaru: koło o promieniu 1 m (przyjęte); rośnie o 2 m za Przesycenie
# Karta w czacie na początku tury na polu Wulkanu i przy wejściu na nie (jeden ruch to jedna karta).
skutkiObszaru:
  wejscie:
    - efekt: true
  poczatekTury:
    - efekt: true
---
Twoja nienawiść wybucha w formie Wulkanu – we wszystkie strony rozlewa się wytworzona twoją magia lawa – każda postać zaczynająca turę lub wchodząca na pole wulkanu (raz na ruch) otrzymuje 5 Obrażeń Fizycznych i zostaje Podpalona.

**Przesycenie:** Za każde podniesienie obszar Wulkanu rośnie o 2 metry.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar” (koło o promieniu 1 m, bo strona nie podaje rozmiaru). Gdy postać zaczyna turę w walce na polu Wulkanu albo na nie wchodzi, czat pokazuje kartę z przyciskiem „Nałóż”: dostaje 5 Obrażeń Fizycznych i zostaje Podpalona. Jeden ruch daje jedną kartę, nawet gdy żeton przejdzie przez lawę. Za każde Przesycenie system powiększa promień koła o 2 metry. Strona nie podaje Wzmocnienia. Strona podaje Poziom 2, a wymagania dają razem 6 punktów (5 Gniewu i 1 Smutku), więc karta podpowie tę Emanację dopiero po przypisaniu jej do poziomu 6 lub wyższego (pytanie do autora).*

Źródło: Postać, część „Emanacje”.
