---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Uniesienie
rodzajZaklecia: kinetyczne
poziom: 2
# Uniesienie: +1 metr Ruchu i 1 więcej za każde Wzmocnienie. Strona nie podaje czasu; przyjęto do końca rundy,
# jak przy innych Intencjach Kinetycznych.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: ruch
      wartosc: 1
    - statystyka: ruch
      wartosc: 1
      rosnie: true
---
Moc magiczna podnosi wszystko do góry, czyniąc przedmioty i postacie lżejszymi. Postacie w obszarze zaklęcia mogą poruszyć się o jeden dodatkowy metr

**Wzmocnienie:** Za każde wzmocnienie pozwala poruszyć się o jeden dodatkowy metr.

*W Foundry: „Nałóż” na karcie efektów formuły zwiększa Ruch zaznaczonych postaci do początku twojej następnej tury, czyli do końca rundy; pole „Ile razy” ma liczbę Wzmocnień tego słowa.*

Źródło: Postać, część „Magia Arkanów”.
