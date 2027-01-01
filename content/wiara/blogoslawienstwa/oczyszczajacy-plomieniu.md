---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Oczyszczający Płomieniu
rodzajZaklecia: swiatla
poziom: 6
# Oczyszczający Płomieniu: zdejmuje 1 wybraną Przypadłość i 1 więcej za każde Wzmocnienie (wybór w okienku przy „Nałóż”).
czasowy:
  zdejmij:
    - stan: wybrany
      poziom: 1
    - stan: wybrany
      poziom: 1
      rosnie: true
---
Pozwala usunąć jedną dowolną Przypadłość z każdego celu objętego zaklęciem

**Wzmocnienie:** Każde wzmocnienie pozwala usunąć kolejną przypadłość.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: przy każdej postaci okienko pyta, które Przypadłości zdjąć: jedną i jeszcze jedną za każde Wzmocnienie (pole „Liczba Wzmocnień”). Wybrane stany znikają w całości, a prawy klik na napisie „Nałożono” je przywraca. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
