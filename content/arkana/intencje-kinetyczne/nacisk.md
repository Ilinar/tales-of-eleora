---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Nacisk
rodzajZaklecia: kinetyczne
poziom: 3
# Nacisk: 1 punkt Zmęczenia do końca rundy i 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  stany:
    - stan: zmeczenie
    - stan: zmeczenie
      rosnie: true
---
Magiczna Moc przygniata do ziemi wszystkie istoty w obszarze działania zaklęcia – jest im trudno wykonywać jakiekolwiek ruchy. Każda z postaci w obszarze zaklęcia na czas jego trwania otrzymuje 1 punkt Zmęczenia.

W podstawowej wersji działa natychmiastowo, a więc do końcu rundy.

**Wzmocnienie:** Za każde wzmocnienie powoduje większy nacisk – nakładając kolejny punkt Zmęczenia

*W Foundry: „Nałóż” na karcie efektów formuły nakłada Zmęczenie na zaznaczone postacie do początku twojej następnej tury, czyli do końca rundy; pole „Ile razy” ma liczbę Wzmocnień tego słowa.*

Źródło: Postać, część „Magia Arkanów”.
