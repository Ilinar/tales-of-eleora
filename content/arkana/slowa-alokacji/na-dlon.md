---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Na Dłoń
poziom: 1
# Wzmocnienie: +1 kość do wszystkich Ataków do końca tury rzucającego, za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: turaUzywajacego
  efekty:
    - pula: atak
      wartosc: 1
      rosnie: true
---
Ta słowo alokacji ustala punkt zaczepienia zaklęcia w miejscu dotkniętym przez maga. Jeśli Mag trzyma przedmiot, to on będzie nośnikiem zaklęcia.
Aby alokacja Na Dłoń mogła zadziałać na przeciwnika, mag musi wykonać Atak (umiejętność zależy od sposobu ataku).

Zaklęcia Alokowane na Dłoń, utrzymują się na dłoni postaci (lub trzymanym w niej przedmiocie) do końca tury – każdy atak nią wykonany będzie wyzwalał zaklęcie.

Wszelkie Obrażenia zadawane przez zaklęcia i penetracje Pancerza lub Odporności, łączą się z obrażeniami zadanymi przez atak wręcz.

**Wzmocnienie:** Każde Wzmocnienie powoduje premię jednej kostki do wszystkich Ataków w turze.

*W Foundry: na karcie efektów kliknij „Nałóż na siebie” przy Na Dłoń: do końca twojej tury masz kość więcej do każdego Ataku za każde Wzmocnienie (pole „Liczba Wzmocnień”). Atak, który wyzwala zaklęcie, wykonaj z karty postaci. Obrażenia zaklęcia nałóż na trafiony cel przyciskiem „Nałóż” przy Intencji; łączenie ich z obrażeniami ataku i przebicia rozlicza gracz z MG. Przy ustawieniu świata „System nakłada sam” nie zaznaczaj przed rzutem nikogo, bo system nałoży efekty formuły na zaznaczone postacie; trafiony cel zaznacz dopiero przed kliknięciem „Nałóż” przy Intencji. Gdy Projekcja ma obszar, połóż go dopiero po trafieniu.*

Źródło: Postać, część „Magia Arkanów”.
