---
# Emanacja złożona ze strony zasad: Zwątpienie powstaje ze Smutku i Strachu, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Nić Zwątpienia
rodzajZaklecia: umyslu
poziom: 3
wymaganaMoc:
  smutek: 2
  strach: 1
# Nić Zwątpienia: stan Unieruchomienia do Wyzwolenia (bez limitu tur). Siła (3 i 3 więcej za każde Wzmocnienie)
# to Trudność Wyzwolenia, zapisana w stanie. Kolejne „Nałóż” na postać już Unieruchomioną dodaje Siłę.
czasowy:
  tury: 0
  wielokrotny: true
  stany:
    - stan: unieruchomienie
      sila: 3
      silaRosnie: 3
      silaDodaj: true
---
Tworzysz Nić która pęta najbliższą postać w odległości 3 metrów od ciebie. Każda postać dotknięta nicią zostaje Unieruchomiona z Siłą 3.

**Wzmocnienie:** Każde wzmocnienie tego zaklęcia zwiększa siłę Unieruchomienia o 3 za każdy poziom.

**Podniesienie:** Podniesienie powoduje spętanie kolejnej postacie w odległości 3 metrów od ostatniej spętanej postaci.

*W Foundry: „Nałóż” na karcie Wyładowania daje zaznaczonej postaci stan Unieruchomienia z Siłą 3 i 3 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. Każde Podniesienie (Przesycenie) pęta kolejną postać w odległości 3 metrów od ostatniej: zaznacz ją i kliknij „Nałóż na zaznaczone”. Przycisk działa wiele razy: kolejne „Nałóż” na postać już Unieruchomioną dodaje jej Siłę zamiast nowego stanu, a prawy klik na napisie cofa ostatnie nałożenie.*

Źródło: Postać, część „Emanacje”.
