# Wątpliwości z pracy nocnej (24.12.2026)

Sprawy, przy których wybrałem rozsądne rozwiązanie i poszedłem dalej. Każda ma: co wybrałem, co innego jest możliwe
i czego potrzebuję od Ciebie. Wybory łatwe do zmiany są też w `docs/DO-DECYZJI.md`, pytania o zasady
w `docs/PYTANIA-DO-AUTORA.md`.

## Po przeglądzie poprawek Sowy

- **Odczyt wymagań jest za luźny przy krótkich nazwach**: wymaganie „Szpon” (atut Wyrwanie) uznaje za spełnione też
  przez atut Szpieg albo Szpetny, bo porównanie znosi odmianę („Mazar” i „Mazowie”). Skutek: czasem brak ikony, nigdy
  fałszywa ikona. Zaostrzenie psuje rozpoznawanie odmian, więc zostawiłem. Poprawić można w `podobneSlowa`
  (`module/rules/wymagania.mjs`) listą wyjątków.
- **Mocniejszy wynik ze starej wiadomości** („Tam!” z wiadomości A po zsumowaniu z B) zastępuje zsumowany stan wynikiem
  samego A. Tak było też przed zmianą; zostawiłem.
- **Przyciski A/R przy okrzyku** zawsze biorą koszt z przycisku, także przy okrzykach, które według zasad są reakcją
  (3 okrzyki). Śledzi, nie blokuje; tylko lista akcji bierze koszt z okrzyku.

## Wiara

- **Kapłan ponawia Przekleństwa ze stanem co turę**, a ponowne nałożenie stanu z poziomami dodaje poziom (poprawka po
  uwagach Sowy). Zmrożenie albo Osłabienie z Przekleństwa urośnie więc o poziom w każdej turze Kapłana, do limitu
  stanu. Tak wynika z obu zasad naraz, ale może być za mocne. Prostsza możliwość: karta „Wezwania trwają” odnawia
  czas, a poziomu nie dodaje. Zmiana: `poczatekTuryWiary` w `module/walka/wiara.mjs` albo `stanyPoNalozeniu`.

