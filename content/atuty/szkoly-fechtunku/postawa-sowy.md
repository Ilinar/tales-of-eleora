---
typ: cecha
nazwa: Postawa Sowy
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 40
wymagania: Szkoła Sowy
# Użycie Postawy Sowy pyta o typ akcji i zapamiętuje go do twojej następnej tury.
skrypt: postawaSowy
efekty:
  - reakcja: "Postawa Sowy: Atak Okazyjny"
    atak: okazyjny
    opis: "Gdy ktoś wykona typ akcji wybrany przy Postawie Sowy."
    gdy: postawaSowy
---
> **Postawa Sowy** (akcja Przygotowania)
> Po użyciu tej akcji Przygotowania wybierz jeden typ akcji (z wyjątkiem Ataku) – każdy, kto ją wykona, prowokuje twój Atak Okazyjny.

*W Foundry: „Postawa Sowy” na liście akcji zużywa Akcję i pyta o typ akcji, który prowokuje atak; karta w czacie go podaje. Do twojej następnej tury przycisk „Postawa Sowy: Atak Okazyjny” w kolumnie „Reakcje” jest podświetlony, a jego podpowiedź podaje wybrany typ. Przycisk otwiera okno ataku i zużywa Reakcję. Czy ktoś wykonał ten typ akcji, oceniasz sam.*
