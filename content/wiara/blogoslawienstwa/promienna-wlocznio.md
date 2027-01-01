---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Promienna Włócznio
rodzajZaklecia: swiatla
poziom: 4
# Promienna Włócznio: zasięg broni białej o 1 metr większy przez rundę i o 1 metr więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - statystyka: zasiegWrecz
      wartosc: 1
    - statystyka: zasiegWrecz
      wartosc: 1
      rosnie: true
---
Wezwania Świetlistej Włóczni zwiększają zasięg broni każdego w jego zasięgu o 1.

**Wzmocnienie:** Każde wzmocnienie zwiększa zasięg broni o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: zasięg ich broni białej rośnie o 1 metr i o 1 metr za każde Wzmocnienie, do początku twojej następnej tury. Pole „Liczba Wzmocnień” jest już wypełnione. Okno ataku później ostrzega o celu poza zasięgiem. Czy Wezwanie zwiększa też zasięg broni dystansowej, strona nie mówi; wtedy dolicz go ręcznie. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
