---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Prowadzący do Celu
rodzajZaklecia: swiatla
poziom: 3
# Prowadzący do Celu: darmowe Celowanie na liście akcji przez rundę: 1 znacznik i 1 więcej za każde
# Wzmocnienie (rosnie), najwyżej do limitu Celowania postaci.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - darmowe: celowanie
      rosnie: true
      opis: "Połóż znacznik Celowania na postaci w zasięgu wzroku: 1 znacznik i 1 więcej za każde Wzmocnienie Wezwania."
---
Każdy w obszarze tego Wezwania może postawić znacznik Celowania na wybranej postaci w zasięgu wzroku

**Wzmocnienie:** Każde wzmocnienie pozwala postawić dodatkowy znacznik (do maksymalnie 3 chyba, że zdolności stawiającego pozwalają na więcej).

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji: do początku twojej następnej tury mają na liście akcji darmowe Celowanie. Darmowe Celowanie kładzie na wybranej postaci od razu 1 znacznik i 1 więcej za każde Wzmocnienie, najwyżej do limitu Celowania tej postaci, która kładzie znaczniki. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
