---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Krzaczasta Zasłona
rodzajZaklecia: wzrostu
poziom: 2
# Krzaczasta Zasłona: +1 kość do Obrony i 1 więcej za każde Wzmocnienie dla postaci na zasłoniętym polu.
# Strona nie podaje czasu; przyjęto do końca rundy, jak przy Barierze i słowach Rozkwitu.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: obrona
      wartosc: 1
    - pula: obrona
      wartosc: 1
      rosnie: true
---
Te słowo Mocy powoduje, że ze stworzonych przez Ciebie Konarów wyrastają gałęzie zasłaniające jedno wybrane pole sąsiadujące z Konarem Nasycanej rośliny. Postać znajdująca się na tym polu otrzymuje premię 1 kostki do wszystkich testów Obrony.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię do Obrony o 1.

*W Foundry: zaznacz postać na zasłoniętym polu i kliknij „Nałóż” na karcie efektów formuły: ma kość więcej do Obrony do początku twojej następnej tury, czyli do końca rundy, i jeszcze jedną za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa).*

Źródło: Postać, część „Magia Arkanów”.
