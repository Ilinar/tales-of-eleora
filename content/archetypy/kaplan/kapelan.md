---
typ: typ
nazwa: Kapelan
archetyp: Kapłan
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Inwokacja Obronna: typ daje tę Inwokację.
  - przedmioty: [Inwokacja Obronna]
    odPoziomu: 1
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 5 – Nałożenie Dłoni: 1 punkt Magicznego Leczenia za każde 3 sukcesy testu Magii (liczba w polu „Ile razy”).
  - odPoziomu: 5
    nazwa: Nałożenie Dłoni
    obrazenia:
      - typ: leczenie
        wartosc: 1
        rosnie: true
# Skrypty zdolności (odPoziomu: poziom zdolności).
skrypty:
  # Poziom 5 – Nałożenie Dłoni: pozycja listy robi test Magii jako Inkantację (Koncentracja, podtrzymanie Litanii)
  # i wpisuje „Ile razy” z sukcesów.
  - skrypt: nalozenieDloni
    odPoziomu: 5
---
## Poziom 1 – Inwokacja Obronna

### Inwokacja Obronna

**Poziom: 2**

Trudność: 2

> Ta inwokacja w swojej podstawowej wersji działa na polach sąsiadujących z inkantującym ją Kapłanem. Działa w formie Aury, która utrzymuje się przez cały czas działania zaklęcia. Efekty Wezwań i Doksologii w jej wnętrzu aktywują się natychmiast dla postaci, które są w jej obszarze, lub w momencie, gdy dana postać pierwszy raz w rundzie wchodzi w jej obszar.

Efekty Wezwań i Doksologii w tej Inwokacji działają tylko na sojuszników czarującego.

**Wzmocnienie: **Każde wzmocnienie tej Inwokacji zwiększa o 1 Obronę postaci dotkniętych jej Wezwaniami.

*W Foundry: postać dostaje Inwokację Obronną z kompendium Wiara, gdy osiągnie pierwszy poziom Kapelana. Inkantuj ją w sekcji Wiara w panelu Magia. Jak nałożyć premię do Obrony, mówi opis Inwokacji na karcie.*

## Poziom 2 – Przynoszący Słowo

Zawsze gdy inkantujesz Wezwanie, możesz wykonać darmowy Podstawowy Ruch. Ten ruch wykonaj przed rozliczeniem akcji Wezwania.

*W Foundry: przed Inkantacją Wezwania przesuń żeton sam. Ten ruch nie zużywa Akcji, więc nie klikaj akcji Ruchu na liście.*

## Poziom 3 – Ukojenie

Raz na turę możesz wykonać akcję Interakcji w ramach Łaski – musisz sąsiadować z postacią, którą chcesz wesprzeć.

*W Foundry: przycisk „Łaska” na liście reakcji zawsze zużywa Reakcję. Przy Ukojeniu kliknij go i licz to jako Akcję: licznik w nagłówku karty pokaże o jedną Reakcję za mało i o jedną Akcję za dużo. To tylko śledzenie kosztów: nic cię nie blokuje. Sąsiedztwo sprawdza MG.*

## Poziom 4 – Wspólna Łaska

Podczas trwania Inwokacji Obronnej Łaska rzucona na siebie działa na wszystkich sojuszników będących pod wpływem Inwokacji Obronnej.

*W Foundry: atrybut podnieś na karcie każdego sojusznika w obszarze Inwokacji Obronnej, a po rundzie przywróć. System tego nie robi.*

## Poziom 5 – Nałożenie Dłoni

> **Nałożenie Dłoni** (akcja Inkantacji)
> Tej akcji Inkantacji możesz użyć tylko wtedy, gdy rozpocząłeś już Litanię za pomocą Inwokacji – jej użycie podtrzymuje Litanię, tak jak akcja Wezwania.

W ramach Nałożenia Dłoni możesz wykonać test Magii – za każde 3 sukcesy w tym teście możesz wyleczyć 1 punkt obrażeń jednej z sąsiadujących z tobą postaci. Wyleczone w ten sposób życie jest traktowane jako Wyleczone Magią.

*W Foundry: kliknij „Nałożenie Dłoni” na liście akcji. System zrobi test Magii jako Inkantację: zużyje Akcję, zmniejszy Koncentrację i podtrzyma trwającą Litanię (bez Litanii okno ostrzega, ale rzut działa). Po udanym teście karta w czacie ma przycisk „Nałóż” z liczbą sukcesów podzieloną przez 3 w polu „Ile razy”. Zaznacz sąsiadującą postać i kliknij „Nałóż”: leczenie liczy się do jej Magicznego Leczenia. Tego, czy postać stoi obok, system nie sprawdza.*

## Poziom 6 – Święta Aura

Zasięg twojej Inwokacji Obronnej zwiększa się do 2 metrów.

*W Foundry: obszar Inwokacji Obronnej zaznacz na mapie sam, o promieniu 2 metrów. System go nie zmienia.*

## Poziom 7 – Egida

Zawsze gdy używasz Ukojenia lub Nałożenia Dłoni, cel akcji otrzymuje do początku twojej następnej tury bonus 2 kostek do Ataku lub Obrony.

*W Foundry: system nie umie dać premii do wyboru. Do początku twojej następnej tury cel sam dodaje 2 kości w oknie ataku albo obrony, zależnie od tego, co wybrałeś.*

## Poziom 8 – Leczące Dłonie

Trudność Nałożenia Dłoni spada o 1. Ponadto możesz w jego ramach wykonać Interakcję.

*W Foundry: strona nie podaje Trudności Nałożenia Dłoni, więc system jej nie zna. Niższą Trudność uwzględnia MG. Interakcję wykonaj bez osobnej Akcji: nie klikaj jej na liście.*

## Poziom 9 – Boskie Wsparcie

Od tej pory każde Wzmocnienie Inwokacji Obronnej zwiększa Obronę sojuszników w jej zasięgu o dwa.

*W Foundry: gdy nakładasz efekt Inwokacji Obronnej, wpisz w polu „Liczba Wzmocnień” dwa razy więcej, niż ma Wzmocnień: Obrona rośnie o 2 za każde.*

## Poziom 10 – Święty Pasterz

Gdy inkantujesz Wezwanie, każdy sojusznik objęty efektem twojej Łaski otrzymuje darmowe Wzmocnienie.

*W Foundry: gdy klikasz „Nałóż” przy twoim Wezwaniu, postać z efektem „Łaska” nałożonym przez ciebie dostaje efekt z liczbą Wzmocnień większą o 1. Łaskę daje przycisk „Nałóż” przy zdolności Łaska (Kapłan, poziom 2). Czy postać z Łaską jest twoim sojusznikiem, system nie sprawdza.*
