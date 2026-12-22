---
typ: typ
nazwa: Medyk Bojowy
archetyp: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Błyskawiczna Pomoc: pierwsza Pomocna Dłoń w turze darmowa.
  - ulga: zdolnosc
    nazwa: Pomocna Dłoń
    koszt: darmowa
    okres: tura
    odPoziomu: 10
  # Poziom 7 – Analiza Bitewna: Intelekt jako kości do Obrony (pozycja okna obrony, odznacz po przekazaniu premii).
  - pula: obrona
    wartosc: 1
    naPoziom: intelekt
    odPoziomu: 7
  # Poziom 3 – Chirurgiczna Precyzja: sukcesy z testu Medycyny jako kości do Ataków na wybranego przeciwnika (liczbę wpisuje gracz).
  - pula: atak
    wartosc: 1
    zaKazde: sukcesy z Chirurgicznej Precyzji
    odPoziomu: 3
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Wsparcie: część premii z Analizy dla sojusznika (liczba kości w polu „Ile razy”), do usunięcia ręcznie.
  - odPoziomu: 4
    nazwa: "Wsparcie: premia z Analizy"
    tury: 0
    efekty:
      - pula: obrona
        wartosc: 1
        rosnie: true
  # Poziom 7 – Analiza Bitewna: cała premia (Intelekt) dla sojusznika, do usunięcia ręcznie.
  - odPoziomu: 7
    nazwa: Analiza Bitewna
    tury: 0
    efekty:
      - pula: obrona
        wartosc: 1
        naPoziom: intelekt
---
## Poziom 1 – Pomocna dłoń

> **Pomocna Dłoń **(reakcja)
> W ramach tej reakcji możesz wykonać akcję Interakcji.

Nie otrzymujesz kar wynikających z Interakcji, nawet gdy masz zajęte obie dłonie.

## Poziom 2 – Bieg Medyka

Możesz dobyć dowolnego produktu alchemicznego w ramach akcji Ruchu.

## Poziom 3 – Chirurgiczna Precyzja

> **Chirurgiczna Precyzja** (reakcja Bojowa)
> Wybierz przeciwnika i wykonaj test Medycyny – sukcesy z tego testu potraktuj jako premię we wszystkich następnych Atakach przeciw niemu do końca tury.

*W Foundry: okno ataku ma pozycję „Chirurgiczna Precyzja”. Przy Ataku na wybranego przeciwnika wpisz tam sukcesy z testu Medycyny, a system doda tyle kości. Do końca tury wpisuj je przy każdym takim Ataku.*

## Poziom 4 – Wsparcie

Gdy używasz Interakcji, by komuś pomóc, możesz podzielić bonus z Analizy.

*W Foundry: zaznacz sojusznika i kliknij przy Wsparciu w zakładce Archetyp ikonę „Pokaż na czacie”. W polu „Ile razy” wpisz, ile kości premii mu dajesz, i kliknij „Nałóż”: dostaje je w oknie obrony. Efekt nie mija sam; usuń go z karty, gdy premia przestaje działać. Analizy system nie liczy, więc swoją część premii wpisz sam w oknie obrony. Interakcję oddaj na karcie.*

## Poziom 5 – Szpital Polowy

> **Szpital Polowy** (akcja Interakcji)
> Gdy używasz Interakcji, jej efekt może dotyczyć wszystkich sąsiadujących z tobą postaci.

## Poziom 6 – Szybkie Szwy

> **Szybkie Szwy** (akcja Interakcji)
> Możesz wykonać test Medycyny, by za każde dwa sukcesy natychmiast uleczyć 1 punkt życia wybranej postaci – traktuj je jako magicznie wyleczone. Aby użyć tej akcji, postać musi być przytomna.

## Poziom 7 – Analiza Bitewna

Od tej pory bonus z Analizy traktuj jako pasywną premię do Obrony – ten bonus może zostać dodany tylko raz jednej postaci. Możesz przekazać go za pomocą Wsparcia.

*W Foundry: twoje okno obrony ma zaznaczoną pozycję „Analiza Bitewna” z kośćmi równymi Intelektowi. Aby przekazać premię, zaznacz sojusznika, kliknij przy Analizie Bitewnej ikonę „Pokaż na czacie” i „Nałóż”. Wtedy odznaczaj tę pozycję u siebie, a gdy premia wraca do ciebie, usuń efekt z karty sojusznika. Tego, że premia działa tylko u jednej postaci, system nie pilnuje.*

## Poziom 8 – Ocucenie

> **Ocucenie** (akcja Interakcji)
> W ramach tej akcji możesz ocucić jedną Nieprzytomną postać. Wykonaj test Medycyny o trudności 4 – jeśli ci się uda, postać odzyskuje przytomność; jeśli miała mniej niż 1 punkt życia, odzyskuje punkty życia do 1.

## Poziom 9 – Perfekcyjne Podanie

Używane i podawane przez ciebie mikstury i maści mają o 1 mniej Zatrucia.

## Poziom 10 – Błyskawiczna Pomoc

W każdej turze pierwsze użycie reakcji Pomocna Dłoń jest darmowe.

*W Foundry: pierwsza Pomocna Dłoń w turze nie zużywa Reakcji, a karta w czacie pokazuje „Błyskawiczna Pomoc: Darmowa”. Kolejne zużywają Reakcję.*
