---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Rozkwit Szamury
rodzajZaklecia: wzrostu
poziom: 4
# Rozkwit Szamury: Oślepienie do końca rundy (Rozkwit trwa jedną turę) i 3 obrażenia Ogłuszające (typ obuchowe),
# 1 więcej za każde Wzmocnienie.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  stany:
    - stan: oslepienie
  obrazenia:
    - typ: obuchowe
      wartosc: 3
    - typ: obuchowe
      wartosc: 1
      rosnie: true
---
Ze Alokowanych przez ciebie Konarów wyrastają kwiaty Szamury których pyłek Oślepia wszystkich z nim sąsiadujących zadając im 3 punkt obrażeń Ogłuszających.

**Wzmocnienie:** Każde wzmocnienie zwiększa obrażenia o 1.

*W Foundry: zaznacz postacie obok Konarów i kliknij „Nałóż” na karcie efektów formuły: dostają obrażenia (Ogłuszające system liczy jako Obuchowe) i są oślepione do początku twojej następnej tury, czyli do końca rundy; pole „Ile razy” ma liczbę Wzmocnień tego słowa.*

Źródło: Postać, część „Magia Arkanów”.
