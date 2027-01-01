---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Drzazga Wściekłości
rodzajZaklecia: destrukcji
poziom: 3
# Drzazga Wściekłości: 3 Obrażenia Fizyczne najbliższej postaci i 3 więcej za każde Wzmocnienie.
czasowy:
  wielokrotny: true
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 3
      rosnie: true
---
Po wyładowaniu tego zaklęcia wystrzeliwujesz pocisk lecący w linii prostej i zadający 3 Obrażenia Fizyczne najbliższej postaci w zasięgu 5 metrów. Jeśli dwie lub więcej postaci znajduje się w tej samej odległości cel wybiera rzucający zaklęcie.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa obrażenia o 3 za każdy poziom.

**Przesycenie:** Przesycenie tego wystrzelenie kolejnego pocisku w kierunku kolejnej postaci znajdującej się w zasięgu 5 metrów. Jeśli wszystkie postacie w zasięgu zaklęcia zostały trafione co najmniej jedną drzazgą, kolejna drzazga ponownie trafia w najbliższą postać.

*W Foundry: zaznacz najbliższą postać w zasięgu 5 metrów i kliknij „Nałóż” na karcie Wyładowania: dostaje obrażenia, a pole „Liczba Wzmocnień” jest już wypełnione. Każde Przesycenie to kolejna drzazga: zaznacz następną postać i kliknij „Nałóż na zaznaczone”, a gdy drzazga wraca do postaci już trafionej, kliknij jej przycisk jeszcze raz. Każde kliknięcie przy tej samej postaci nakłada efekt jeszcze raz, a napis przy przycisku pokazuje, ile razy już trafił (prawy klik na napisie cofa ostatnie nałożenie).*

Źródło: Postać, część „Emanacje”.
