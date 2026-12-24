---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Niedźwiedzia Łapa
poziom: 3
# Niedźwiedzia Łapa: reakcja Zamach na liście reakcji celu (następny atak w tej turze obejmuje dwa cele),
# do końca zaklęcia (bez limitu tur). Obrażenia łapy liczy gracz.
czasowy:
  tury: 0
  efekty:
    - reakcja: Zamach
      opis: Następny atak obejmuje też pole w zasięgu broni, które sąsiaduje z pierwszym atakowanym polem.
---
To słowo powoduje, że jedna z dłoni celu zmienia się w niedźwiedzią łapę – traci na chwytności – więc nie można w niej dzierżyć broni. Niedźwiedzia łapa zadaje 2 podstawowe obrażenia. Właściciel Niedźwiedziej łapy może wykonać reakcję Zamachu:

**Zamach (reakcja)**
Przygotowujesz szeroki atak – który zaatakuje dodatkowe pole znajdujące się w zasięgu broni i sąsiadujące z pierwszym atakowanym polem.

**Wzmocnienie:** Każde wzmocnienie zwiększa Obrażenia od łapy o dwa.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel dostaje na liście reakcji Zamach. Kliknięcie zużywa Reakcję, a następny atak w tej turze obejmuje dwa cele. Obrażenia łapy (2 i 2 więcej za każde Wzmocnienie) rozlicza gracz, a tego, że w łapie nie można trzymać broni, pilnuje MG. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
