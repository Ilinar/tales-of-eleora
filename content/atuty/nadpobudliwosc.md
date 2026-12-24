---
typ: cecha
nazwa: Nadpobudliwość
img: icons/svg/downgrade.svg
rodzaj: negatywna
koszt: 20
# Okno rzutu zaznacza karę, gdy to samo działanie co ostatnio (pamięć walki).
skrypt: nadpobudliwosc
efekty:
  - pula: test
    wartosc: -2
    zawsze: false
  - pula: atak
    wartosc: -2
    zawsze: false
  - pula: obrona
    wartosc: -2
    zawsze: false
---
Gdy twoja postać wykonuje dwie takie same akcje bądź reakcje z rzędu, otrzymuje do drugiej z nich karę 2 kostek.

*W Foundry: w walce system pamięta twoje ostatnie działanie. Gdy drugi raz z rzędu atakujesz, wykonujesz tę samą reakcję (na przykład Unik), inkantujesz albo używasz Okrzyku, okno rzutu ma już zaznaczoną „Nadpobudliwość” (−2 kości) i pisze dlaczego. Ruch przerywa serię: przesunięcie żetonu w twojej turze albo przycisk „Ruch” liczy się jak akcja Ruchu, więc atak, ruch i znowu atak nie dają kary. Przy innych testach zaznacz ją sam.*
