---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Sokole Oczy
poziom: 2
# Sokole Oczy: +2 kości do testów Percepcji i 1 więcej za każde Wzmocnienie oraz darmowe Celowanie na liście akcji,
# do końca zaklęcia (bez limitu tur). Raz na początku tury pilnuje gracz.
czasowy:
  tury: 0
  efekty:
    - pula: percepcja
      wartosc: 2
    - pula: percepcja
      wartosc: 1
      rosnie: true
    - darmowe: celowanie
      opis: Na początku swojej tury połóż znacznik Celowania na jednym widzianym celu.
skutkiObszaru:
  poczatekTuryEfektu:
    - opis: Możesz teraz położyć znacznik Celowania na jednym widzianym celu (darmowe Celowanie na liście akcji).
---
To słowo przemienia oczy celu w sokole, zwiększając ich możliwości – dodaj 2 kości do rzutów na percepcje.

Podczas Walki posiadacz Sokolich Oczu, może na początku każdej swojej tury położyć znacznik celowania na jednym widzianym przez siebie celu.

**Wzmocnienie:** Każde wzmocnienie zwiększa bonus do percepcji o kolejną kość.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel ma 2 kości więcej do testów Percepcji i kość więcej za każde Wzmocnienie (pole „Ile razy” ma liczbę Wzmocnień tego słowa), a na liście akcji dostaje darmowe Celowanie. Na początku każdej tury celu w walce czat pokazuje kartę z przypomnieniem o darmowym Celowaniu; użyj go raz na turę, tego system nie pilnuje. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
