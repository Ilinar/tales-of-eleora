---
# Emanacja złożona ze strony zasad: Oddanie powstaje ze Strachu i Radości, a pole wymaganaMoc podaje Moc każdej z nich.
typ: emanacja
nazwa: Lojalność
rodzajZaklecia: umyslu
poziom: 2
wymaganaMoc:
  strach: 1
  radosc: 2
# Lojalność: Pancerz i Odporność (na stronie „Osłona”) celu co najmniej takie jak rzucającego w chwili nałożenia.
# Strona nie podaje czasu, więc efekt trwa do końca zaklęcia rzucającego albo do usunięcia ręcznie.
czasowy:
  tury: 0
  trwaDo: zaklecie
  efekty:
    - statystykaCoNajmniej: pancerz
      wartosc: 1
      naPoziom: pancerz
    - statystykaCoNajmniej: odpornosc
      wartosc: 1
      naPoziom: odpornosc
obszar: { ksztalt: linia, metry: 3, szerokosc: 3, zaPrzesycenie: 1, szerokoscZaPrzesycenie: 2 }   # pas 3 m szeroki i 3 m długi z obrazka na stronie; za Przesycenie 1 m dłuższy i o jedno pole szerszy z każdego boku
---
Pancerz i Osłona postaci w obszarze zaklęcia rośnie do poziomu twojego Pancerza i Osłony

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność oszacowania czy postać jest prawdziwa o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę)

**Przesycenie:** Każde Przesycenie zwiększa obszar zaklęcia o 1 metr.

*W Foundry: kliknij „Połóż obszar” na karcie Wyładowania i połóż przed sobą pas szeroki na 3 pola i długi na 3 metry. Ustaw kursor na krawędzi swojego pola, od której pas ma się zacząć. Kółko myszy z wciśniętym Ctrl go obraca. Postacie w obszarze staną się celami. Kliknij przy nich „Nałóż” na tej samej karcie: ich Pancerz i Odporność rosną do twoich (z chwili nałożenia), a wyższe zostają. „Osłonę” ze strony system czyta jako Odporność (pytanie do autora). Efekt trwa do końca twojego zaklęcia; bez trwającego zaklęcia zdejmij go z karty, gdy minie. Wzmocnienie mówi o Trudności oszacowania, czy postać jest prawdziwa, jak przy iluzjach: system go nie stosuje, a dłuższego czasu działania pilnuje MG. Strona podaje Poziom 2, a wymagania dają razem 3 punktów (1 Strachu i 2 Radości), więc karta podpowie tę Emanację dopiero po przypisaniu jej do poziomu 3 lub wyższego (pytanie do autora). Za każde Przesycenie system wydłuża pas o 1 metr i poszerza go o jedno pole z każdego boku.*

Źródło: Postać, część „Emanacje”.
