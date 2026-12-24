---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Rogi Welesa
poziom: 2
# Rogi Welesa: reakcja z oknem Ataku Okazyjnego (po Szarży) i +2 kości do testów Charyzmy przeciw członkom
# Kultu Welesa (do zaznaczenia w oknie testu); do końca zaklęcia (bez limitu tur). Obrażenia Rogów liczy gracz.
czasowy:
  tury: 0
  efekty:
    - reakcja: Rogi Welesa
      atak: okazyjny
      opis: Atak Okazyjny Wręcz po wykonaniu Szarży.
    - pula: charyzma
      wartosc: 2
      zawsze: false
---
Ta słowo mocy powoduje że na głowie celu wyrastają rogi tura. Nazwa tego Słowa pochodzi od legendarnego maga-bohatera Welesa – twórcy Bractwa Brązowych Magów.

Użytkownik Rogów może wykonać Atak Okazyjny Wręcz zawsze gdy wykona Szarżę.

Właściciel Rogów Welesa dostaje bonus 2 kostek do wszystkich testów Charyzmy przeciw członkom Kultu Welesa.

**Wzmocnienie:** Każde wzmocnienie zwiększa Obrażenia zadawane przez Rogi Welesa o jeden.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel dostaje na liście reakcji pozycję „Rogi Welesa”. Po Szarży kliknij ją, żeby wykonać Atak Okazyjny Wręcz za Reakcję. W oknie testu Charyzmy przeciw członkom Kultu Welesa zaznacz premię 2 kości. Obrażenia Rogów (o 1 więcej za każde Wzmocnienie) dolicza gracz, bo strona nie podaje, ile zadają bez Wzmocnień. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
