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
  # Poziom 7 – Analiza Bitewna: Intelekt jako kości do Obrony (pozycja okna obrony, zaznaczona sama, dopóki premii
  # nie ma sojusznik, któremu nałożono ją przyciskiem „Nałóż”).
  - pula: obrona
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    gdy: premiaNieOddana
    odPoziomu: 7
  # Poziom 3 – Chirurgiczna Precyzja: sukcesy z testu Medycyny jako kości do Ataków na wybranego przeciwnika (liczbę wpisuje gracz).
  - pula: atak
    wartosc: 1
    zaKazde: sukcesy z Chirurgicznej Precyzji
    odPoziomu: 3
  # Poziom 9 – Perfekcyjne Podanie: mikstury i maści, które używasz albo podajesz, dają przy „Nałóż” o 1 mniej Zatrucia.
  - statystyka: zatrucieMikstur
    wartosc: 1
    odPoziomu: 9
  # Poziom 2 – Bieg Medyka: Dobycie produktu alchemicznego bez Reakcji, razem z akcją Ruchu (przycisk wśród darmowych działań).
  - darmowe: inne
    opis: Dobycie produktu alchemicznego w ramach akcji Ruchu.
    gdy: ruchWTurze
    odPoziomu: 2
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

*W Foundry: przycisk „Pomocna Dłoń” na liście reakcji zużywa Reakcję i pisze w czacie. Interakcję rozegraj jak zwykle, a kary za zajęte ręce (−3 kości) nie wpisuj.*

## Poziom 2 – Bieg Medyka

Możesz dobyć dowolnego produktu alchemicznego w ramach akcji Ruchu.

*W Foundry: wśród darmowych działań w zakładce Bitwa jest przycisk „Bieg Medyka”: Dobycie, które nie zużywa Reakcji. Użyj go razem z akcją Ruchu: w walce przycisk jest podświetlony, gdy w tej turze użyłeś Ruchu albo przesunąłeś żeton, a bez tego użycie tylko ostrzega.*

## Poziom 3 – Chirurgiczna Precyzja

> **Chirurgiczna Precyzja** (reakcja Bojowa)
> Wybierz przeciwnika i wykonaj test Medycyny – sukcesy z tego testu potraktuj jako premię we wszystkich następnych Atakach przeciw niemu do końca tury.

*W Foundry: okno ataku ma pozycję „Chirurgiczna Precyzja”. Przy Ataku na wybranego przeciwnika wpisz tam sukcesy z testu Medycyny, a system doda tyle kości. Do końca tury wpisuj je przy każdym takim Ataku.*

## Poziom 4 – Wsparcie

Gdy używasz Interakcji, by komuś pomóc, możesz podzielić bonus z Analizy.

*W Foundry: zaznacz sojusznika i kliknij przy Wsparciu w zakładce Archetyp ikonę „Pokaż na czacie”. W polu „Ile razy” wpisz, ile kości premii mu dajesz, i kliknij „Nałóż”: dostaje je w oknie obrony. Efekt nie mija sam; usuń go z karty, gdy premia przestaje działać. Twoja pozycja „Analiza” w oknie obrony daje cały Intelekt, więc gdy oddałeś część premii, wpisz oddane kości z minusem w polu „Dodatkowe kości”. Interakcję oddaj na karcie.*

## Poziom 5 – Szpital Polowy

> **Szpital Polowy** (akcja Interakcji)
> Gdy używasz Interakcji, jej efekt może dotyczyć wszystkich sąsiadujących z tobą postaci.

*W Foundry: przycisk „Szpital Polowy” na liście akcji zużywa Akcję i pisze w czacie. Gdy nakładasz preparat, wskaż wszystkie postacie obok siebie (klawisz T nad każdym żetonem) i dopiero wtedy kliknij w czacie „Nałóż”.*

## Poziom 6 – Szybkie Szwy

> **Szybkie Szwy** (akcja Interakcji)
> Możesz wykonać test Medycyny, by za każde dwa sukcesy natychmiast uleczyć 1 punkt życia wybranej postaci – traktuj je jako magicznie wyleczone. Aby użyć tej akcji, postać musi być przytomna.

*W Foundry: przycisk „Szybkie Szwy” na liście akcji zużywa Akcję i pisze w czacie. Rzuć test Medycyny z karty postaci, a za każde 2 sukcesy dodaj wybranej postaci 1 punkt Zdrowia na jej karcie.*

## Poziom 7 – Analiza Bitewna

Od tej pory bonus z Analizy traktuj jako pasywną premię do Obrony – ten bonus może zostać dodany tylko raz jednej postaci. Możesz przekazać go za pomocą Wsparcia.

*W Foundry: twoje okno obrony ma zaznaczoną pozycję „Analiza Bitewna” z kośćmi równymi Intelektowi. Aby przekazać premię, zaznacz sojusznika, kliknij przy Analizie Bitewnej ikonę „Pokaż na czacie” i „Nałóż”. Dopóki sojusznik ma ten efekt, pozycja w twoim oknie obrony nie jest zaznaczona. Gdy premia ma wrócić do ciebie, usuń efekt z karty sojusznika, a pozycja znów będzie zaznaczona. Gdy przekażesz premię drugiemu sojusznikowi, usuń ją sam pierwszemu: system nie pilnuje, że premię ma tylko jedna postać.*

## Poziom 8 – Ocucenie

> **Ocucenie** (akcja Interakcji)
> W ramach tej akcji możesz ocucić jedną Nieprzytomną postać. Wykonaj test Medycyny o trudności 4 – jeśli ci się uda, postać odzyskuje przytomność; jeśli miała mniej niż 1 punkt życia, odzyskuje punkty życia do 1.

*W Foundry: przycisk „Ocucenie” na liście akcji zużywa Akcję i pisze w czacie. Rzuć test Medycyny z karty postaci z Trudnością 4. Gdy się uda, zdejmij postaci stan Nieprzytomność (HUD żetonu), a gdy miała mniej niż 1 punkt Zdrowia, ustaw jej Zdrowie na 1.*

## Poziom 9 – Perfekcyjne Podanie

Używane i podawane przez ciebie mikstury i maści mają o 1 mniej Zatrucia.

*W Foundry: gdy używasz albo podajesz miksturę lub maść, przycisk „Nałóż” na jej karcie dolicza celowi o 1 mniej Zatrucia.*

## Poziom 10 – Błyskawiczna Pomoc

W każdej turze pierwsze użycie reakcji Pomocna Dłoń jest darmowe.

*W Foundry: pierwsza Pomocna Dłoń w turze nie zużywa Reakcji, a karta w czacie pokazuje „Błyskawiczna Pomoc: Darmowa”. Kolejne zużywają Reakcję.*
