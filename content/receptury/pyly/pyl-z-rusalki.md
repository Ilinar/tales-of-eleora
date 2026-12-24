---
typ: "receptura"
nazwa: "Pył z Rusałki"
rodzaj: "pyl"
poziom: 5
zatrucie: 1
cena: "1 G"
czasowy:
  tury: 1
  stany:
    - stan: oszolomienie
skutkiObszaru:
  wejscie:
    - efekt: true
    - test: wola
      trudnosc: 3
      opis: Test Woli przed każdym ruchem w obszarze.
  poczatekTury:
    - test: wola
      trudnosc: 3
      opis: Test Woli przed każdym ruchem w obszarze.
---
Pył rozsypywany przez Rusałki powoduje potężne halucynacje. Każdy, kto znajdzie się w obszarze zostaje Oszołomiony na jedną turę. Ponadto, aby się poruszyć, musi zdać test Woli o trudności 3.

Narzędzia: Zestaw Alchemiczny<br>Reagenty: 1x Pył z Rusałki

*W Foundry: gdy żeton wchodzi do obszaru, czat pokazuje kartę z przyciskiem „Nałóż” (Oszołomienie) i przyciskiem testu Woli o Trudności 3. Na początku tury w obszarze karta ma sam przycisk testu. Przy kolejnym ruchu w obszarze kliknij przycisk testu na tej samej karcie jeszcze raz.*
