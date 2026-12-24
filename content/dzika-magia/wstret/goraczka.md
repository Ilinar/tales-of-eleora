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
obszar: { ksztalt: aura, metry: 1 }   # otaczające cię postacie: przyjęte sąsiadujące, aura o promieniu 1 m; rośnie o 1 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
# 2 obrażenia Ogłuszające (w systemie: Obuchowe) na początku tury postaci, która stoi w aurze.
skutkiObszaru:
  poczatekTury:
    - obrazenia: 2
      typ: obuchowe
---
Otaczające Cię postacie czują się słabo – na czas trwania zaklęcia otrzymują 1 punkt Osłabienia i 2 punkt obrażeń Ogłuszających na początku każdej tury.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zwiększa zasięg zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania (aura o promieniu 1 metra wokół ciebie), a postacie obok ciebie staną się celami; odznacz siebie. „Nałóż” na karcie Wyładowania daje zaznaczonym postaciom wokół ciebie Osłabienie. Efekt nie ma limitu tur: zdejmij go z karty celu, gdy postać się wyzwoli albo zaklęcie się skończy. Gdy postać zaczyna turę w walce w aurze, czat pokazuje kartę z przyciskiem „Nałóż”: 2 obrażenia Ogłuszające (na karcie: Obuchowe). Karta przychodzi każdej postaci w aurze, także tej, która nie była celem: kliknij tylko u tych, na które działa zaklęcie. Trudności Wyzwolenia i dłuższego czasu działania ze Wzmocnień pilnuje MG, a zasięg z Przesyceń zaznacza gracz.*

Źródło: Postać, część „Emanacje”.
