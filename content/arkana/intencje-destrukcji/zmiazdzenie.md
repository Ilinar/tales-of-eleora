---
# Słowo Mocy ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: slowo
nazwa: Zmiażdżenie
rodzajZaklecia: destrukcji
poziom: 4
# Zmiażdżenie: −1 Pancerza do końca walki (efekt bez limitu tur, do usunięcia ręcznie) i 3 Obrażenia Fizyczne;
# każde Wzmocnienie: −1 Pancerza i 2 obrażenia więcej. Efekt powstaje przed zadaniem obrażeń, więc Pancerz spada najpierw.
czasowy:
  tury: 0
  efekty:
    - statystyka: pancerz
      wartosc: -1
    - statystyka: pancerz
      wartosc: -1
      rosnie: true
  obrazenia:
    - typ: fizyczne
      wartosc: 3
    - typ: fizyczne
      wartosc: 2
      rosnie: true
---
To potężne zaklęcie miażdży pancerz każdej postaci w obszarze zaklęcia. Każda postać znajdująca się w obszarze zaklęcia otrzymuje 3 Obrażenia Fizyczne. Postaci Trafione zaklęciem tracą jeden punkt Pancerza do końca walki. Jeśli Pancerz wynikał z noszonej zbroi – musi ona zostać naprawiona, w przeciwnym razie, bonus wraca bo następnym długim odpoczynku. W przypadku otrzymywania Obrażeń – najpierw odejmij Pancerz, potem zadaj Obrażenia.

**Wzmocnienie:** Każde wzmocnienie zadaje 2 dodatkowe Obrażenia Fizyczne miażdży dodatkowy punkt Pancerza.

*W Foundry: „Nałóż” na karcie efektów formuły zmniejsza Pancerz zaznaczonych celów, a potem zadaje im obrażenia; pole „Ile razy” ma liczbę Wzmocnień tego słowa. Utrata Pancerza zostaje na karcie celu jako efekt: po walce usuń go z karty. Naprawę zbroi i powrót Pancerza po długim odpoczynku pilnuje MG.*

Źródło: Postać, część „Magia Arkanów”.
