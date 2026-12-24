---
typ: "receptura"
nazwa: "Maść ze Śluzu Damokosza"
rodzaj: "masc"
poziom: 4
zatrucie: 3
cena: "1 G"
# Na początku każdej tury posmarowanej postaci karta w czacie z leczeniem 1 punktu (efekt bez skutków z „Nałóż” jest znacznikiem).
skutkiObszaru:
  poczatekTuryEfektu:
    - obrazenia: 1
      typ: leczenie
---
Na początku każdej tury posmarowana postać leczy jeden punkt Obrażeń Fizycznych.

Narzędzia: Kociołek<br>Reagenty: Śluz Damokosza

*W Foundry: zaznacz posmarowaną postać i kliknij „Nałóż”: dostaje efekt maści (i jej Zatrucie). Na początku każdej jej tury w walce czat pokazuje kartę z przyciskiem „Nałóż”: leczenie 1 punktu. System liczy je jak Magiczne Leczenie: najpierw leczy Obrażenia Fizyczne, potem Obuchowe, i nie leczy ponad limit Magicznego Leczenia postaci. Gdy maść przestanie działać, usuń efekt z karty postaci.*
