---
typ: typ
nazwa: Granatowi Magowie
archetyp: Mag
efekty:
  # Poziom 2 – Telekineza: 2 darmowe Wzmocnienia przy Inkantacji Intencji Kinetycznej.
  - inkantacja: wzmocnienie
    wartosc: 2
    forma: arkana
    grupa: intencje-kinetyczne
    odPoziomu: 2
  # Poziom 8 – Mistrzostwo Przenoszenia: +1 kość za każdą Alokację inkantowaną w tej Formule (liczbę wpisuje gracz).
  - pula: magia
    wartosc: 1
    zaKazde: Alokacja w tej Formule
    forma: arkana
    odPoziomu: 8
# Poziom 6 – Powalenie: przycisk „Nałóż” na karcie reakcji kładzie Powalenie na trafionym (do wstania).
czasowy:
  - odPoziomu: 6
    nazwa: Powalenie
    tury: 0
    stany:
      - stan: powalenie
przedmioty:
  # Poziom 1 – Dłoń Bryzara: Słowo Projekcji z kompendium Arkana.
  - przedmioty: [Dłoń Bryzara]
    odPoziomu: 1
  # Poziom 3 – Formuła Bryzara.
  - przedmioty: [Formuła Bryzara]
    odPoziomu: 3
  # Poziom 5 – Chwyt: Słowo Intencji z kompendium Arkana.
  - przedmioty: [Chwyt]
    odPoziomu: 5
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 6 – Powalenie: reakcja wskazuje cele ostatniej Intencji i ostrzega przy innej Intencji niż Odrzucenie, Przyciągnięcie albo Przeniesienie.
  - skrypt: powalenieIntencji
    odPoziomu: 6
  # Poziom 7 – Odrzucenie: Pchnięcie po Przygotowaniu w tej turze wskazuje postacie na wszystkich polach wokół.
  - skrypt: odrzuceniePchnieciem
    odPoziomu: 7
---
Bractwo Magów założone przez Arcymaga Bryzara ma swoją siedzibę w Beregu. Granatowi specjalizują się w kilkukrotnych alokacjach czarów.

## Poziom 1 – Dłoń Bryzara

### Dłoń Bryzara (Słowo Projekcji)

**Poziom: 2**

Dłoń Bryzara to projekcja typowa dla Granatowych Magów. Jej nazwa pochodzi od imienia na poły legendarnego Arcymaga, który założył Granatowe Bractwo. Projekcja ta sprawia, że magia formuje się w kształt dłoni. Choć podstawowa forma ma wielkość zbliżoną do dłoni czarodzieja, zwiększanie trudności inkantacji pozwala znacznie powiększyć jej rozmiar.

**Wzmocnienie:** Każde wzmocnienie zwiększa rozmiar dłoni o metr.

*W Foundry: postać dostaje Słowo Dłoń Bryzara z kompendium „Arkana”, gdy osiągnie ten poziom.*

## Poziom 2 – Telekineza

Twoje intencje Zaklęć Kinetycznych zawsze otrzymują 2 darmowe wzmocnienia.

*W Foundry: przy Inkantacji Intencji Kinetycznej okno dolicza 2 darmowe Wzmocnienia do pola „Liczba Wzmocnień”. Nie podnoszą Trudności, a karta czatu pokazuje, ile z nich było darmowych.*

## Poziom 3 – Formuła Bryzara

Formuła Bryzara, według legend odkryta przez największego z Granatowych Magów, umożliwia jej użytkownikom podtrzymanie mocy zaklęcia, a następnie przemieszczanie go. Używając tej formuły, mag najpierw tworzy Projekcję, potem nadaje jej Intencję, by móc wielokrotnie ją Alokować.

Nie da się Alokować jednego zaklęcia na ten sam obszar dwa razy w ciągu tej samej tury. Jeśli obszar się pokrywa, zaklęcie działa na nim tylko raz.

Formułę kończy słowo Zamknięcia bądź Zerwanie zaklęcia.

> **Projekcja > Intencja > Alokacja (+) > Zamknięcie**

*W Foundry: postać dostaje Formułę Bryzara z kompendium „Arkana”, gdy osiągnie ten poziom. W walce system zapamiętuje, na kogo padła każda Alokacja: postacie w położonym obszarze, a przy Projekcji bez obszaru wskazane klawiszem T. Gdy kolejna Alokacja tej formuły w tej samej turze trafia którąś z nich, zaklęcie działa na nią tylko raz, więc nie nakładaj efektu drugi raz. Okno Inkantacji ostrzega o tym, gdy ta postać jest wskazana. Obszaru bez postaci system nie porównuje.*

## Poziom 4 – Pchnięcie

**Pchnięcie **(akcja Inkantacji)
Potrafisz wyzwolić uproszczoną Intencję Pchnięcia bez Projekcji i Alokacji. Wykonaj test Magii o trudności 2 – za każde przebicie możesz Wymusić Ruch jednej sąsiadującej postaci bądź przedmiotu o 1 metr w wybranym przez siebie kierunku.

*W Foundry: „Pchnięcie” jest na liście akcji: zużywa Akcję i pisze w czacie. Test Magii rzuć pulą Mocy przy stole (Trudność 2), a postacie i przedmioty przesuń sam. Przycisk nie zmienia Koncentracji ani trwającego zaklęcia.*

## Poziom 5 – Chwyt

### Chwyt (Słowo Intencji)

**Poziom: 2**

Trudność: 6

Ta niezwykle potężna Intencja, będąca największą tajemnicą Granatowego Bractwa, na pierwszy rzut oka nie wydaje się niezwykła, lecz w połączeniu z Formułą Bryzara potrafi siać ogromne zniszczenie. Postacie znajdujące się w obszarze pierwszej Alokacji zaklęcia zostają Unieruchomione (podstawowa siła zaklęcia to 1). Następna Alokacja Chwytu Wymusza Poruszenie się wszystkich Schwytanych postaci do miejsca następnej Alokacji zaklęcia.

Postać, która wyrwie się z Unieruchomienia, przestaje podlegać efektowi zaklęcia.

**Wzmocnienie:** Każde wzmocnienie zwiększa siłę Unieruchomienia o 1.

*W Foundry: postać dostaje Słowo Chwyt z kompendium „Arkana”, gdy osiągnie ten poziom.*

## Poziom 6 – Powalenie

> **Powalenie** (Reakcja)
> Tej reakcji możesz użyć tylko po Inkantacji jednej z następujących Intencji: Odrzucenie, Przyciągnięcie lub Przeniesienie. Gdy użyjesz tej reakcji, każdy trafiony zaklęciem zostanie również powalony.

*W Foundry: „Powalenie” jest na liście reakcji: zużywa Reakcję i pisze w czacie. Gdy nikogo nie wskazujesz, system wskazuje sam postacie, które były wskazane przy twojej ostatniej Intencji w tej turze, i ostrzega, jeśli to nie było Odrzucenie, Przyciągnięcie ani Przeniesienie. Kliknij na karcie „Nałóż”, żeby położyć im stan Powalenie.*

## Poziom 7 – Odrzucenie

Jeśli w tej turze wykonałeś Przygotowanie, twoja reakcja Pchnięcia zadziała na wszystkich polach dookoła ciebie.

*W Foundry: gdy w tej turze wykonałeś Przygotowanie, przycisk „Pchnięcie” na liście akcji sam wskazuje postacie na polach wokół twojego żetonu, a karta w czacie je wymienia. Przesuń je sam. Zasady mówią o „reakcji Pchnięcia”, a Pchnięcie jest akcją Inkantacji; system liczy to przy Pchnięciu z listy akcji.*

## Poziom 8 – Mistrzostwo Przenoszenia

Otrzymujesz premię 1 kostki do inkantacji za każdą Alokację, którą inkantowałeś w trakcie wypowiadania tej Formuły.

*W Foundry: okno Inkantacji Słowa Mocy ma pozycję „Mistrzostwo Przenoszenia” z polem na liczbę. Wpisz w nim, ile Alokacji inkantowałeś już w tej Formule, a okno doda tyle kości.*

## Poziom 9 – Druga Dłoń

Możesz Inkantować Projekcję Dłoń Bryzara w ramach reakcji Magiczne Gesty.

*W Foundry: system nie łączy tych dwóch działań. Kliknij „Magiczne Gesty” na liście reakcji, potem inkantuj Dłoń Bryzara przyciskiem A w sekcji Arkana i oddaj sobie Akcję na karcie (pole Akcje w zakładce Bitwa).*

## Poziom 10 – Potęga Uderzenia

Od tej pory twoje zaklęcia Wymuszające Poruszanie zadają 2 razy więcej obrażeń Ogłuszających.

*W Foundry: system tego nie liczy. Obrażenia Ogłuszające (w systemie nazywają się Obuchowe) takich zaklęć podwój sam.*
