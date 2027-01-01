---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Inwokacja Obronna
poziom: 2
wymagania: Typ – Kapelan, poziom 1
# Inwokacja Obronna: +1 Obrony za każde Wzmocnienie u postaci dotkniętych jej Wezwaniami, do końca Litanii
# (bez limitu tur, do usunięcia ręcznie). Bez Wzmocnień efekt nic nie daje.
czasowy:
  tury: 0
  efekty:
    - statystyka: obrona
      wartosc: 1
      rosnie: true
obszar: { ksztalt: aura, metry: 1, dla: sojusznicy }   # pola sąsiadujące: aura o promieniu 1 m; Wzmocnienia podnoszą Obronę, nie obszar
---
Ta inwokacja w swojej podstawowej wersji działa na polach sąsiadujących z inkantującym ją Kapłanem. Działa w formie Aury, która utrzymuje się przez cały czas działania zaklęcia. Efekty Wezwań i Doksologii w jej wnętrzu aktywują się natychmiast dla postaci, które są w jej obszarze, lub w momencie, gdy dana postać pierwszy raz w rundzie wchodzi w jej obszar.

Efekty Wezwań i Doksologii w tej Inwokacji działają tylko na sojuszników czarującego.

**Wzmocnienie:** Każde wzmocnienie tej Inwokacji zwiększa o 1 Obronę postaci dotkniętych jej Wezwaniami.

*W Foundry: Po udanej Inkantacji panel Magia pokazuje trwającą Litanię i liczbę Wzmocnień, a karta Inwokacji ma przycisk „Połóż obszar”: aura o promieniu 1 metra (pola sąsiadujące) idzie razem z twoim żetonem, a ty i sojusznicy w niej (żetony z tym samym nastawieniem co twój) staniecie się celami. Gdy Inwokacja ma Wzmocnienia, kliknij „Nałóż” przy nich na karcie Inwokacji: ich Obrona rośnie o 1 za każde Wzmocnienie (pole „Liczba Wzmocnień”). Sojusznik, który wejdzie w obszar później, też dostaje na karcie swój przycisk. Po końcu Litanii usuń efekt z kart. Wezwania tej Inwokacji nakładaj tylko na sojuszników. Przy ustawieniu świata „System nakłada sam” dostają premię zaraz po położeniu obszaru.*

Źródło: Postać, typ Kapelan.
