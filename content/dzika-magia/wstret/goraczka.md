---
# Emanacja złożona ze strony zasad: Wstręt powstaje z Gniewu i Smutku, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Gorączka
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  gniew: 1
  smutek: 1
# Gorączka: Osłabienie na czas zaklęcia (Zaklęcie Umysłu, więc do Wyzwolenia, bez limitu tur).
# Obrażenia Ogłuszające na początku każdej tury: karta w czacie dla postaci w aurze (skutkiObszaru).
czasowy:
  tury: 0
  stany:
    - stan: oslabienie
obszar: { ksztalt: aura, metry: 2, zaPrzesycenie: 1, dla: inni }   # aura o promieniu 2 m z obrazka na stronie, bez samego maga (otaczające cię postacie); rośnie o 1 m za Przesycenie
# 2 obrażenia Ogłuszające (w systemie: Obuchowe) na początku tury postaci, która stoi w aurze.
skutkiObszaru:
  poczatekTury:
    - obrazenia: 2
      typ: obuchowe
---
Otaczające Cię postacie czują się słabo – na czas trwania zaklęcia otrzymują 1 punkt Osłabienia i 2 punkt obrażeń Ogłuszających na początku każdej tury.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zwiększa zasięg zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania: aura o promieniu 2 metrów wokół ciebie idzie razem z twoim żetonem. Postacie w obszarze poza tobą staną się celami. „Nałóż” na tej samej karcie daje im znacznik Osłabienia, który znika najpóźniej na końcu tury postaci. Dopóki zaklęcie trwa, dodawaj na karcie nowy znacznik na początku każdej jej tury. Gdy postać zaczyna turę w walce w aurze, czat pokazuje kartę z przyciskiem „Nałóż”: 2 obrażenia Ogłuszające (na karcie: Obuchowe). Karta przychodzi każdej postaci w aurze, także tej, która nie była celem: kliknij tylko u tych, na które działa zaklęcie. Trudności Wyzwolenia i dłuższego czasu działania ze Wzmocnień pilnuje MG. Za każde Przesycenie system powiększa promień aury o 1 metr.*

Źródło: Postać, część „Emanacje”.
