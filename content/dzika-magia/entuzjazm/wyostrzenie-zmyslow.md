---
# Emanacja złożona ze strony zasad: Entuzjazm powstaje z Radości i Gniewu, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Wyostrzenie Zmysłów
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  radosc: 1
  gniew: 1
# Wyostrzenie Zmysłów: premia 3 kości do testów Percepcji i 2 więcej za każde Wzmocnienie, na czas zaklęcia (bez limitu tur).
# Premię do testów w czasie reakcji wpisuje gracz.
czasowy:
  tury: 0
  efekty:
    - pula: percepcja
      wartosc: 3
    - pula: percepcja
      wartosc: 2
      rosnie: true
obszar: { ksztalt: aura, metry: 0, zaPrzesycenie: 1 }   # bez Przesyceń sam mag, więc bez obszaru; za każde Przesycenie 1 m wokół niego (obrazek na stronie)
---
Otrzymujesz 3 kostkę premii do testów Percepcji i jedną kostkę do testów podjętych w trakcie reakcji.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię do percepcji o 2 oraz premię do testów podjętych w ramach reakcji o 1.

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar zaklęcia o 1 metr.

*W Foundry: zaznacz swój żeton i kliknij „Nałóż” na karcie Wyładowania: dostajesz premię do testów Percepcji, a pole „Liczba Wzmocnień” jest już wypełnione. Premię 1 kości i 1 więcej za każde Wzmocnienie do testów w czasie reakcji wpisujesz w oknie testu. Efekt nie ma limitu tur: zdejmij go z karty, gdy zaklęcie się skończy. Gdy masz Przesycenia, karta ma też przycisk „Połóż obszar”: aura wokół ciebie o promieniu tylu metrów, ile masz Przesyceń, idzie razem z twoim żetonem. Wtedy premię dostają też postacie w aurze, gdy klikniesz przy nich „Nałóż”.*

Źródło: Postać, część „Emanacje”.
