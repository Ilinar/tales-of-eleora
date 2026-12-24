---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Drzazga Wściekłości
rodzajZaklecia: destrukcji
poziom: 3
# Drzazga Wściekłości: 3 Obrażenia Fizyczne najbliższej postaci i 3 więcej za każde Wzmocnienie.
czasowy:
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

*W Foundry: zaznacz najbliższą postać w zasięgu 5 metrów i kliknij „Nałóż” na karcie Wyładowania: dostaje obrażenia, a pole „Ile razy” ma liczbę Wzmocnień. Każde Przesycenie to kolejna drzazga: zaznacz następną postać i kliknij przycisk jeszcze raz. Drugą drzazgę w tę samą postać rozlicza MG, bo przycisk działa na każdy cel raz.*

Źródło: Postać, część „Emanacje”.
