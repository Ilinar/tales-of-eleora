---
typ: typ
nazwa: Obrońca
archetyp: Wojownik
# Efekty nakładane przyciskiem „Nałóż” (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 1 – Obrona: sojusznik dostaje tyle kości do Obrony, ile wynosi twoje Parowanie, do końca bieżącej tury
  # (reakcja w cudzej turze).
  - odPoziomu: 1
    nazwa: Obrona
    tury: 1
    koniec: turaBiezaca
    wymagaCelu: bezReakcjiObronnej
    efekty:
      - pula: obrona
        wartosc: 1
        naPoziom: parowanie
  # Poziom 2 – Zatrzymanie: Unieruchomienie do początku twojej następnej tury.
  - odPoziomu: 2
    nazwa: Zatrzymanie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    stany:
      - stan: unieruchomienie
  # Poziom 8 – Bezpieczeństwo: po Zasłonie sojusznicy dostają połowę jej premii (w górę) do końca twojej tury.
  - odPoziomu: 8
    nazwa: Bezpieczeństwo
    tury: 1
    koniec: turaUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
        naPoziom: zaslonaPolowa
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Obrona: lista akcji ostrzega, gdy wskazany sojusznik nie stoi obok.
  - skrypt: celObok
    odPoziomu: 1
  # Poziom 3 – Zawiązanie Walką: po twojej Zasłonie akcja Ataku przeciwnika obok ciebie na kogoś innego daje na karcie ataku przycisk twojego Ataku Okazyjnego.
  - skrypt: zawiazanieWalka
    odPoziomu: 3
  # Poziom 2 – Zatrzymanie: bez obrażeń broni, obrażenia z samych Przebić.
  - skrypt: dwaSztychy
    odPoziomu: 2
  # Poziom 5 – Walnięcie Tarczą: po udanym Parowaniu obrażenia Obuchowe równe Parowaniu dla atakującego.
  - skrypt: walniecieTarcza
    odPoziomu: 5
  # Poziom 9 – Potężne Walnięcie: +1 do Walnięcia Tarczą za każde 2 Przebicia w teście Parowania.
  - skrypt: potezneWalniecie
    odPoziomu: 9
  # Poziom 8 – Bezpieczeństwo: po Zasłonie przycisk „Nałóż” z efektem tego poziomu.
  - skrypt: poZaslonie
    odPoziomu: 8
  # Poziom 10 – Mistrzowska Obrona: efekt Obrony trwa do początku twojej następnej tury.
  - skrypt: mistrzowskaObrona
    odPoziomu: 10
  # Poziom 6 – Potrzask: pierwsza Zasłona w turze liczy się jak Przygotowanie.
  - skrypt: potrzask
    odPoziomu: 6
# Efekty zdolności (odPoziomu: poziom zdolności).
efekty:
  # Poziom 7 – Ciągłe Parowanie: +1 do premii Parowania za każdą Zasłonę i każde Parowanie w tej rundzie.
  - statystyka: parowanie
    wartosc: 1
    zaKazde: zaslonaParowanieRunda
    odPoziomu: 7
---
## Poziom 1 – Obrona

> **Obrona** (reakcja Parowania)
> Jeśli sojusznik znajdujący się na polu sąsiadującym z tobą zostaje zaatakowany, możesz w ramach reakcji wykonać Parowanie, aby dodać wynikający z niego bonus do Obrony sojusznika. Tej reakcji możesz użyć tylko wtedy, gdy broniona postać nie wykonała reakcji obronnej.

*W Foundry: zaznacz bronionego sojusznika i kliknij „Obrona” na liście reakcji. Zużywa to Reakcję, a karta w czacie ma przycisk „Nałóż”: sojusznik dostaje w oknie obrony tyle kości, ile wynosi twoje Parowanie. Premia znika z końcem bieżącej tury. Gdy żetony stoją na mapie, system ostrzega, jeśli wskazany sojusznik nie stoi obok ciebie, ale niczego nie blokuje. Gdy wskazany sojusznik wykonał już w tej turze Unik, Parowanie albo Zasłonę (pamięć walki), system też ostrzega.*

## Poziom 2 – Zatrzymanie

> **Zatrzymanie **(reakcja Ataku Okazyjnego)
> Ten Atak Okazyjny nie zadaje obrażeń, za to trafiony nim przeciwnik zostaje Unieruchomiony do początku twojej następnej tury (lub do momentu Wyrwania Się z Unieruchomienia). Przebicia w tym ataku traktowane są jako obrażenia.

*W Foundry: „Zatrzymanie” na liście reakcji otwiera okno ataku i zużywa Reakcję. Okno ma pozycję „Zatrzymanie”: obrażenia broni spadają do 0, więc karta ataku liczy obrażenia z samych Przebić. Karta ataku ma przy każdym trafionym przycisk „Nałóż”, który nakłada Unieruchomienie do początku twojej następnej tury. Wyrwanie się zdejmuje stan jak zwykle.*

## Poziom 3 – Zawiązanie Walką

Gdy używasz akcji Zasłona, do początku twojej następnej tury każdy sąsiadujący przeciwnik, który wykonuje akcję Ataku na kogoś innego niż ty, prowokuje twój Atak Okazyjny. Ten Atak Okazyjny rozpatrz przed rozpatrzeniem Ataku przeciwnika.

*W Foundry: gdy po twojej Zasłonie przeciwnik, przy którym stoisz na mapie, wykona akcję Ataku na kogoś innego, karta jego ataku ma po obronie przycisk twojego Ataku Okazyjnego. Kliknij go, zanim ktoś kliknie „Zadaj obrażenia”. Zużywa to Reakcję. Bez żetonów na mapie zaznacz przeciwnika i kliknij „Atak Okazyjny” na liście reakcji.*

## Poziom 4 – Ruchoma twierdza

Gdy używasz akcji Zasłona, możesz wykonać Podstawowy Ruch.

*W Foundry: po Zasłonie przesuń żeton sam o swój Podstawowy Ruch. Ten ruch nie zużywa Akcji.*

## Poziom 5 – Walnięcie Tarczą

> Zawsze gdy twoje Parowanie się powiedzie, zadaj przeciwnikowi tyle obrażeń Ogłuszających, ile wynosi twoje Parowanie.

*W Foundry: gdy po twoim Parowaniu atak chybi, karta ataku pokazuje obrażenia Obuchowe (Ogłuszające) równe twojemu Parowaniu i przycisk „Zadaj obrażenia atakującemu”. Klika go atakujący albo MG, a Odporność atakującego zmniejsza obrażenia jak zwykle.*

## Poziom 6 – Potrzask

W każdej turze po pierwszym użyciu Zasłony jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: po pierwszej Zasłonie w turze czat pisze, że jesteś traktowany tak, jakbyś wykonał Przygotowanie, a zdolności „po Przygotowaniu” działają same.*

## Poziom 7 – Ciągłe Parowanie

Twój bonus z Parowania rośnie o 1 za każdą akcję Zasłony i reakcję Parowania, których użyłeś w tej rundzie.

*W Foundry: premia Parowania na karcie rośnie o 1 za każdą Zasłonę i każde Parowanie w tej rundzie. System liczy je sam.*

## Poziom 8 – Bezpieczeństwo

Po użyciu akcji Zasłony, do końca tury, sąsiadujący z tobą sojusznicy (dopóki zajmują sąsiadujące pole) otrzymują połowę (zaokrąglając w górę) wynikającego z niej bonusu.

*W Foundry: zaznacz sąsiadujących sojuszników i użyj Zasłony. Wiadomość o Zasłonie ma przycisk „Nałóż”: każdy z nich dostaje w oknie obrony połowę twojej Zasłony (w górę) w kościach, do końca twojej tury. Gdy sojusznik albo ty odejdziecie z sąsiednich pól, system sam zdejmuje mu efekt i pisze o tym w czacie (żetony na mapie, w walce). Gdy cofniesz ten ruch (Ctrl+Z), efekt wraca.*

## Poziom 9 – Potężne Walnięcie

Za każde dwa przebicia w teście Parowania możesz zadać dodatkowy punkt obrażeń za pomocą Walnięcia Tarczą.

*W Foundry: karta ataku sama dolicza do Walnięcia Tarczą 1 obrażenie za każde 2 Przebicia w teście Parowania, czyli za każde 2 sukcesy Parowania ponad sukcesy ataku.*

## Poziom 10 – Mistrzowska Obrona

Gdy użyjesz reakcji Obrona, wynikający z niej bonus utrzymuje się na towarzyszu do początku twojej następnej tury.

*W Foundry: efekt z przycisku „Nałóż” po Obronie trwa do początku twojej następnej tury, a nie do końca bieżącej.*
