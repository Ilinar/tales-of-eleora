---
typ: okrzyk
nazwa: Trafna Obelga
img: icons/magic/sonic/explosion-shock-sound-wave.webp
atrybut: charyzma
umiejetnosc: blef
wymagane: 3
przeciw: hart
czasowy:
  tury: 1
  efekty:
    # Kara za sukcesy także w ataku na krzyczącego; sama Uraza (−2) dotyczy tylko innych celów.
    - pula: atak
      wartosc: -1
      rosnie: true
  stany:
    - stan: uraza
      poziom: 1
---
Wykonaj test sporny Blefu przeciw Hartowi postaci – jeśli się powiedzie, postać otrzymuje Urazę, której źródłem jesteś ty. Za każde 3 sukcesy zwiększ karę Urazy do Ataku o 1. Kara do Ataku, którą twoja Obelga nakłada za każde 3 sukcesy, dotyczy również Ataków wymierzonych w ciebie.

*W Foundry: to Obelga Prowokatora (poziom 1). Używaj jej zamiast zwykłej Obelgi. Kara za sukcesy liczy się w każdym ataku tej postaci, a 2 kości kary z samej Urazy tylko w ataku na kogoś innego niż ty.*
