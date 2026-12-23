---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Rozszarpanie
rodzajZaklecia: destrukcji
poziom: 5
# Rozszarpanie: słowo działa dwa razy po 3 Obrażenia Fizyczne (razem 6) i jeszcze raz (3) za każde Wzmocnienie.
# System sumuje aktywacje i odejmuje Pancerz raz.
czasowy:
  obrazenia:
    - typ: fizyczne
      wartosc: 6
    - typ: fizyczne
      wartosc: 3
      rosnie: true
---
To słowo magii to nośnik morderczej intencji mającej zmasakrować wszystkie istoty żywe w obszarze jej działania. Każda postać znajdująca się w obszarze zaklęcia otrzymuje 3 Obrażenia Fizyczne. Efekt tego słowa i wszystkich słów żywiołów w tej formule aktywowane dwukrotnie.

**Wzmocnienie:** Każde wzmocnienie powoduje ponowną aktywacje tego słowa i słów żywiołów w tej formule.

*W Foundry: „Nałóż” na karcie efektów formuły zadaje zaznaczonym celom obrażenia obu aktywacji naraz, a pole „Ile razy” ma liczbę Wzmocnień tego słowa. Pancerz system odejmuje raz od sumy. Ponowne aktywacje słów Żywiołów z tej formuły rozlicza gracz.*

Źródło: Postać, część „Magia Arkanów”.
