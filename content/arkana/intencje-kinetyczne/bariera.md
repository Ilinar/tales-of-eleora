---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Bariera
rodzajZaklecia: kinetyczne
poziom: 3
# Bariera: +2 kości do Obrony do końca rundy i 2 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: obrona
      wartosc: 2
    - pula: obrona
      wartosc: 2
      rosnie: true
---
To słowo magii blokuje wszelkie formy ataku. Każda postać w obszarze zaklęcia otrzymuje premię 2 kostek do wszystkich rzutów obronnych.

Aby zaklęcie zadziałało cała postać musi znajdować się w obszarze zaklęcia.

W podstawowej wersji działa natychmiastowo, a więc do końcu rundy.

**Wzmocnienie:** Każde wzmocnienie pozwala zwiększyć tę premię o 2.

*W Foundry: zaznacz postacie, które w całości stoją w obszarze, i kliknij „Nałóż” na karcie efektów formuły: dostają premię do Obrony do początku twojej następnej tury, czyli do końca rundy. Pole „Ile razy” ma liczbę Wzmocnień tego słowa.*

Źródło: Postać, część „Magia Arkanów”.
