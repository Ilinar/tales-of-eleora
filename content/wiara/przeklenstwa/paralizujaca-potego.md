---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Paraliżująca Potęgo
rodzajZaklecia: swiatla
poziom: 3
# Paraliżująca Potęgo: stan Unieruchomienia do Wyzwolenia (bez limitu tur, do usunięcia ręcznie).
# Siła (2 i 1 więcej za każde Wzmocnienie) to Trudność Wyzwolenia, zapisana w stanie; nie poziom stanu.
czasowy:
  tury: 0
  stany:
    - stan: unieruchomienie
      sila: 2
      silaRosnie: 1
---
To Wezwanie Unieruchamia z Siłą 2.

**Wzmocnienie:** Każde wzmocnienie zwiększa Siłę Unieruchomienia o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: dostają stan Unieruchomienia z Siłą 2 i 1 więcej za każde Wzmocnienie. Siła zapisuje się w stanie i widać ją w opisie efektu na karcie postaci. Test Zwinności Unieruchomionej postaci (Wyzwolenie) bierze ją jako Trudność, a pod wynikiem jest przycisk: po udanym teście „Zdejmij” usuwa Unieruchomienie, a po nieudanym „Zapisz niższą Trudność” obniża Siłę o liczbę sukcesów. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
