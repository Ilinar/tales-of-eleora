---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Odrzucająca Bariera
rodzajZaklecia: kinetyczne
poziom: 5
# Odrzucająca Bariera: +4 kości do Obrony do końca rundy (jak Bariera) i 4 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: obrona
      wartosc: 4
    - pula: obrona
      wartosc: 4
      rosnie: true
---
To zaklęcie działa analogicznie do Bariery, z tym że premia do obrony wynosi 4, a każdy kto próbuje zaatakować postać lub przedmiot pokryty barierą zostaje odrzucony o 4 metry.

**Wzmocnienie:** Każde wzmocnienie zwiększa premię do obrony o 4 wymusza na celu ruch o dodatkowe 4 metry.

*W Foundry: zaznacz postacie, które w całości stoją w obszarze, i kliknij „Nałóż” na karcie efektów formuły: dostają premię do Obrony do początku twojej następnej tury, czyli do końca rundy. Pole „Ile razy” ma liczbę Wzmocnień tego słowa. Kto atakuje postać pod barierą, tego odsuwa gracz o 4 metry i o kolejne 4 za każde Wzmocnienie.*

Źródło: Postać, część „Magia Arkanów”.
