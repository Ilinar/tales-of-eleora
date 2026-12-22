---
typ: "okrzyk"
nazwa: "Zagrożenie"
atrybut: "charyzma"
umiejetnosc: "zastraszanie"
wymagane: 3
przeciw: "hart"
czasowy:
  efekty:
    - pula: atak
      wartosc: -1
      rosnie: true
  stany:
    - stan: uraza
---
Wykonaj test Zastraszania przeciw Hartowi przeciwnika – przeciwnik jest Urażony. Za każde 3 sukcesy zmniejsz Atak przeciwnika o 1.
