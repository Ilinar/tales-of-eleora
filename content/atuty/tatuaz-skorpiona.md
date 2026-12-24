---
typ: cecha
nazwa: Tatuaż Skorpiona
img: icons/svg/poison.svg
rodzaj: plemienna
koszt: 30
wymagania: Plemię Mazar albo Typ Mazari
# Skrypt: trucizna na dłoniach („Nałóż na broń” pozwala wybrać dłoń, atak bez broni ją aktywuje; lista w CONTRIBUTING.md).
skrypt: truciznaNaDlonie
efekty:
  # Z trucizną na dłoniach ataki bez broni zadają Obrażenia Fizyczne (pozycja okna ataku, zaznaczona przy truciźnie na dłoni).
  - obrazenia: bezBroni
    typ: fizyczne
    zawsze: false
---
Potrafisz nałożyć truciznę na gołe dłonie – jeśli to zrobisz, twoje ataki wręcz zadają Obrażenia Fizyczne.

*W Foundry: przycisk „Nałóż na broń” przy truciźnie w panelu Alchemii pozwala wybrać prawą albo lewą dłoń. Gdy dłoń ma truciznę, okno ataku bez broni ma pozycję tej trucizny i od razu zaznaczoną pozycję „Tatuaż Skorpiona”, więc obrażenia ataku stają się Fizyczne. „Nałóż” trucizny na karcie ataku zużywa dawki z dłoni.*
