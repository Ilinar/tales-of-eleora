---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Niepojęty Majestacie
rodzajZaklecia: swiatla
poziom: 5
# Niepojęty Majestacie: utrata 1 punktu Koncentracji i 1 więcej za każde Wzmocnienie, od razu przy nałożeniu.
# Punkty spadają do końca albo Zerwania zaklęcia postaci (koncentracjaMod), Koncentracja nie spada poniżej 0.
czasowy:
  tury: 0
  obrazenia:
    - typ: utrataKoncentracji
      wartosc: 1
    - typ: utrataKoncentracji
      wartosc: 1
      rosnie: true
---
Wszyscy w zasięgu wezwania traci 1 punkt Koncentracji.

**Wzmocnienie:** Każde wzmocnienie Koncentrację o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: każda traci 1 punkt Koncentracji i 1 więcej za każde Wzmocnienie, ale nie spada poniżej 0. Punkty wracają, gdy skończy się albo zostanie zerwane zaklęcie tej postaci, tak jak Koncentracja wydana na Inkantację. Prawy klik na napisie „Nałożono” oddaje punkty. U Kapłana, który trzyma kolejność Litanii, karta „Wezwania trwają” przypomina o tym Wezwaniu na początku każdej jego tury, aż do Doksologii: zastosuj je wtedy jeszcze raz, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
