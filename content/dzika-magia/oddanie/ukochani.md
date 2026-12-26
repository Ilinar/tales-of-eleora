---
# Emanacja złożona ze strony zasad: Oddanie powstaje ze Strachu i Radości, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Ukochani
rodzajZaklecia: iluzji
poziom: 4
wymaganaMoc:
  strach: 2
  radosc: 2
# Ukochani: „Nałóż” daje postaci znacznik zaklęcia bez skutków. Na początku każdej jej tury czat pokazuje kartę
# z przyciskiem Rozproszenia (znika samo przy następnym ataku na nią), jeśli stoi obok Ukochanego.
skutkiObszaru:
  poczatekTuryEfektu:
    - opis: Rozproszenie tylko wtedy, gdy postać zaczyna turę obok swojego Ukochanego.
    - stan: rozproszenie
obszar: { ksztalt: aura, metry: 2, zaPrzesycenie: 1 }   # aura o promieniu 2 m z obrazka na stronie; rośnie o 1 m za Przesycenie
---
Obok każdej postaci w obszarze zaklęcia pojawia się iluzoryczna postać kochanej przez nią osoby (miłości życia, rodzica, rodzeństwa a może dziecka?) – ty możesz wybrać na którym polu. Ukochani to Cienie z tym wyjątkiem, że osoby zaczynające turę w ich sąsiedztwie są Rozproszone.
Cienie są traktowani jako twoi sojusznicy gdy rozliczasz flankę lub Osaczenie. Cienie mogą być celem ataku i znikają po jednym trafieniu.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność oszacowania czy postać jest prawdziwa o 1, wydłuża czas jego działania o 1 Turę (bądź minutę), oraz zwiększa obronę Cieni o 2.

**Przesycenie:** Każde Przesycenie zwiększa obszar zaklęcia o 1 metr.

*W Foundry: Ukochanych postaw na mapie jako żetony. Kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 2 metrów wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: dostają efekt zaklęcia bez skutków. Na początku każdej tury takiej postaci w walce czat pokazuje kartę z przyciskiem „Nałóż”: Rozproszenie, które znika samo przy następnym ataku na nią. Kliknij go, jeśli postać stoi obok swojego Ukochanego. Gdy zaklęcie się skończy, usuń efekt z karty postaci. Flankę, Osaczenie, Obronę Cieni ze Wzmocnień i ich zniknięcie po trafieniu rozstrzyga MG. Trudności oszacowania, czy postać jest prawdziwa, i dłuższego czasu działania ze Wzmocnień też pilnuje MG. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
