---
typ: typ
nazwa: Obrońca
archetyp: Wojownik
# Efekty nakładane przyciskiem „Nałóż” z karty ataku na trafionych (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 2 – Zatrzymanie: Unieruchomienie do początku twojej następnej tury.
  - odPoziomu: 2
    nazwa: Zatrzymanie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: unieruchomienie
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 2 – Zatrzymanie: bez obrażeń broni, obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    odPoziomu: 2
---
## Poziom 1 – Obrona

> **Obrona** (reakcja Parowania)
> Jeśli sojusznik znajdujący się na polu sąsiadującym z tobą zostaje zaatakowany, możesz w ramach reakcji wykonać Parowanie, aby dodać wynikający z niego bonus do Obrony sojusznika. Tej reakcji możesz użyć tylko wtedy, gdy broniona postać nie wykonała reakcji obronnej.

## Poziom 2 – Zatrzymanie

> **Zatrzymanie **(reakcja Ataku Okazyjnego)
> Ten Atak Okazyjny nie zadaje obrażeń, za to trafiony nim przeciwnik zostaje Unieruchomiony do początku twojej następnej tury (lub do momentu Wyrwania Się z Unieruchomienia). Przebicia w tym ataku traktowane są jako obrażenia.

*W Foundry: „Zatrzymanie” na liście reakcji otwiera okno ataku i zużywa Reakcję. Okno ma pozycję „Zatrzymanie”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Karta ataku ma przy każdym trafionym przycisk „Nałóż”, który nakłada Unieruchomienie do początku twojej następnej tury. Wyrwanie się zdejmuje stan jak zwykle.*

## Poziom 3 – Zawiązanie Walką

Gdy używasz akcji Zasłona, do początku twojej następnej tury każdy sąsiadujący przeciwnik, który wykonuje akcję Ataku na kogoś innego niż ty, prowokuje twój Atak Okazyjny. Ten Atak Okazyjny rozpatrz przed rozpatrzeniem Ataku przeciwnika.

## Poziom 4 – Ruchoma twierdza

Gdy używasz akcji Zasłona, możesz wykonać Podstawowy Ruch.

## Poziom 5 – Walnięcie Tarczą

> Zawsze gdy twoje Parowanie się powiedzie, zadaj przeciwnikowi tyle obrażeń Ogłuszających, ile wynosi twoje Parowanie.

## Poziom 6 – Potrzask

W każdej turze po pierwszym użyciu Zasłony jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

## Poziom 7 – Ciągłe Parowanie

Twój bonus z Parowania rośnie o 1 za każdą akcję Zasłony i reakcję Parowania, których użyłeś w tej rundzie.

## Poziom 8 – Bezpieczeństwo

Po użyciu akcji Zasłony, do końca tury, sąsiadujący z tobą sojusznicy (dopóki zajmują sąsiadujące pole) otrzymują połowę (zaokrąglając w górę) wynikającego z niej bonusu.

## Poziom 9 – Potężne Walnięcie

Za każde dwa przebicia w teście Parowania możesz zadać dodatkowy punkt obrażeń za pomocą Walnięcia Tarczą.

## Poziom 10 – Mistrzowska Obrona

Gdy użyjesz reakcji Obrona, wynikający z niej bonus utrzymuje się na towarzyszu do początku twojej następnej tury.
