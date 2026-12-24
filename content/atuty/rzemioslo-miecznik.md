---
typ: cecha
nazwa: "Rzemiosło: Miecznik"
img: icons/svg/upgrade.svg
rodzaj: pozytywna
koszt: 20
poczatek:
  umiejetnosci:
    atletyka: 2
# Premia raz po przygotowaniu, przy pierwszym trafieniu; potem pole odznacza się samo: odpowiedzi graczy, gracze 28 (docs/ODPOWIEDZI-GRACZY.md).
warunek: przygotowaną bronią
efekty:
  - pierwszeTrafienie: obrazenia
    wartosc: 1
    zawsze: false
---
Byłeś czeladnikiem u mistrza jednego z poniższych zawodów. Potrafisz wykonywać proste usługi związane z danym zawodem, jeśli masz dostęp do odpowiednich narzędzi.

**Miecznik**

Zaczynasz z umiejętnością Atletyka na poziomie 2. Potrafisz naprawić drobne uszkodzenia, naostrzyć bądź wyważyć broń – tak przygotowana broń przy pierwszym trafieniu zada dodatkowy punkt obrażeń.

*W Foundry: zaznacz na karcie postaci przy atucie pole „przygotowaną bronią”, gdy walczysz taką bronią. Wtedy okno ataku ma pozycję „Pierwsze trafienie przygotowaną bronią” z +1 obrażeń, także poza walką w trackerze. Po pierwszym trafieniu (gdy ktoś kliknie „Zadaj obrażenia”) pole odznacza się samo: zaznacz je znowu, gdy ponownie przygotujesz broń. Umiejętność Atletyka na poziomie 2 postać dostaje w kreatorze postaci bez kosztu PD.*

