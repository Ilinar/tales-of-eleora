---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Oczyszczający Podmuch
rodzajZaklecia: umyslu
poziom: 2
# Oczyszczający Podmuch: zdejmuje Podpalenie, Oszołomienie (Ogłuszenie) i Oślepienie; „Nałóż” działa wiele razy, bo efekt
# powtarza się na początku każdej tury rzucającego.
czasowy:
  wielokrotny: true
  zdejmij:
    - stan: podpalenie
    - stan: oszolomienie
    - stan: oslepienie
---
Natychmiast zdmuchujesz znajdujący się w obszarze działania pył i palące się pola, ponadto możesz ugasić Palące się postacie, a także zdjąć statusy Ogłuszenia i Oślepienia z postaci w obszarze zaklęcia.

Podczas działania tego zaklęcia efekt zostaje powtórzony na początku każdej twojej tury.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zaklęcia zwiększa obszar ataku o 1 metr.

*W Foundry: zaznacz postacie w obszarze i kliknij „Nałóż” na karcie Wyładowania: tracą Podpalenie, Oszołomienie (Ogłuszenie) i Oślepienie w całości. Na początku każdej twojej tury zaznacz je znowu i kliknij „Nałóż” jeszcze raz: przycisk zostaje na karcie. Pył i palące się pola usuń z mapy sam. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 2 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
