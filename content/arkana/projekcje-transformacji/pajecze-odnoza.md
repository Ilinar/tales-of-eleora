---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Pajęcze Odnóża
poziom: 5
# Pajęcze Odnóża: darmowy atak wręcz na liście akcji, do końca zaklęcia (bez limitu tur).
# Przycisk podświetlony do pierwszego użycia w turze; dodatkowe ataki z Wzmocnień tylko ostrzegają.
czasowy:
  tury: 0
  efekty:
    - darmowe: atak
      opis: Raz na turę darmowy atak wręcz, za każde Wzmocnienie jeszcze jeden.
      gdy: razNaTure
---
Postaci zaklętej tym słowem Mocy, wyrastają 4 pajęcze odnóża. Od tej pory może poruszać się po Trudnym Terenie i przechodzić przez przeszkody i postacie, tak jakby ich nie było. Ponadto może poruszać się po ścianach.

Raz na turę postać posiadająca odnóża może wykonać jeden darmowy atak wręcz.

**Wzmocnienie:** Każde wzmocnienie pozwala wykonać dodatkowy darmowy atak.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel dostaje na liście akcji darmowy atak. Wykonaj nim jeden atak wręcz na turę i jeszcze jeden za każde Wzmocnienie; w walce przycisk jest podświetlony do pierwszego ataku w turze, a każdy następny tylko ostrzega: przy Wzmocnieniach wykonaj mimo ostrzeżenia tyle dodatkowych ataków, ile masz Wzmocnień. Ruch po Trudnym Terenie, przez przeszkody i postacie oraz po ścianach rozstrzyga MG. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
