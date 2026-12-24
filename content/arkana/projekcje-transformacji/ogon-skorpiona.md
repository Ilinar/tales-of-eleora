---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Ogon Skorpiona
poziom: 4
# Ogon Skorpiona: reakcja z oknem Ataku Okazyjnego na końcu tury, do końca zaklęcia (bez limitu tur).
# Obrażenia ogona, Zatrucie i zasięg 2 pól liczy gracz.
czasowy:
  tury: 0
  efekty:
    - reakcja: Ogon Skorpiona
      atak: okazyjny
      opis: Na końcu tury, jeśli ogon nie atakował, Atak Okazyjny na postać w jego zasięgu (2 pola).
---
Ta słowo mocy powoduje że na plecach celu wyrasta ogon Skorpiona. Ogon jest są traktowane jako dodatkowa kończyna o zasięgu 2 pól a jego podstawowe obrażenia są równe 2. Zawsze gdy twoje trafienie zadaje co najmniej jeden punkt Obrażeń Fizycznych, przeciwnik otrzymuje 2 punkty zatrucia.

Posiadając Ogon Skorpiona, na końcu każdej tury, jeśli nie wykonałeś nim żadnego ataku, możesz wykonać nim Atak Okazyjny na postać w jego zasięgu.

**Wzmocnienie:** Każde wzmocnienie zwiększa Obrażenia i Zatrucia zadawane przez Ogon Skorpiona o 2.

*W Foundry: zaznacz cel Przemiany i kliknij „Nałóż” na karcie efektów formuły: cel dostaje na liście reakcji pozycję „Ogon Skorpiona” z oknem Ataku Okazyjnego. Strona nie mówi, czy ten atak zużywa Reakcję; system ją zużywa. Obrażenia ogona (2 i 2 więcej za każde Wzmocnienie), zasięg 2 pól i Zatrucie po trafieniu za co najmniej 1 Obrażenie Fizyczne (2 i 2 więcej za każde Wzmocnienie) rozlicza gracz. Efekt nie ma limitu tur: usuń go z karty celu, gdy zaklęcie się skończy.*

Źródło: Postać, część „Magia Arkanów”.
