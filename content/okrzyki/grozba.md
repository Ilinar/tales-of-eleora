---
typ: okrzyk
nazwa: Groźba
atrybut: charyzma
umiejetnosc: zastraszanie
wymagane: 3
przeciw: hart
czasowy:
  nazwa: Groźba
  tury: 1
  efekty:
    - statystyka: ruch
      wartosc: -1
      rosnie: true
  stany:
    - stan: przerazenie
      poziom: 1
---
Wykonaj test Zastraszania przeciw Hartowi przeciwnika – przeciwnik jest Przerażony. Za każde 3 sukcesy zmniejsz Podstawowy Ruch przeciwnika o 1.
