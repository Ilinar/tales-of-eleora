---
typ: "okrzyk"
nazwa: "Obelga"
atrybut: "charyzma"
umiejetnosc: "blef"
wymagane: 3
przeciw: "hart"
czasowy:
  efekty:
    # Większa kara Urazy: tylko w ataku na kogoś innego niż krzyczący (źródło Urazy).
    - pula: atak
      wartosc: -1
      rosnie: true
      zawsze: false
      gdy: celPozaUraza
  stany:
    - stan: uraza
---
Wykonaj test sporny Blefu przeciw Hartowi postaci – jeśli się powiedzie, postać otrzymuje Urazę, której źródłem jesteś ty. Za każde 3 sukcesy zwiększ karę Urazy do Ataku o 1.

*W Foundry: „Nałóż” daje postaci Urazę i zapamiętuje, że to ty jesteś jej źródłem. Gdy ta postać atakuje kogoś innego, okno ataku samo zaznacza karę 2 kości i dodatkową karę z Obelgi. Gdy atakuje ciebie albo nie wskazała celu, kary są odznaczone.*
