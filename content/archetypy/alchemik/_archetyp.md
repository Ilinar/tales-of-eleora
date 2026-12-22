---
typ: archetyp
nazwa: Alchemik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Zawsze pod ręką: Preparat w ramach reakcji (przycisk na liście reakcji).
  - darmowe: preparatReakcja
    opis: Bez preparatów wymagających Ataku.
    odPoziomu: 2
  # Poziom 8 – Ofensywna Analiza: Intelekt do pierwszego Ataku po Analizie (pokazanej na czacie) w tej turze.
  - pula: atak
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    gdy: pierwszyAtakPoAnalizie
    odPoziomu: 8
---
## Poziom 1 – Receptura testowa

Każdego dnia możesz z resztek przygotować jedną znaną sobie recepturę Pierwszego Poziomu – powstały w ten sposób przedmiot alchemiczny musi zostać użyty tego samego dnia. (Ta zdolność działa tylko w trakcie aktywnej gry – jeśli gracze mają przerwę między sesjami, postać może użyć jednej receptury raz na tydzień.)

## Poziom 2 – Zawsze pod ręką

Możesz użyć Preparatu w ramach reakcji (za wyjątkiem preparatów wymagających Ataku).

*W Foundry: na liście reakcji jest przycisk „Zawsze pod ręką”. Wybierasz w nim recepturę z karty (bez Pyłów, Petard i Rac, bo wymagają Ataku), a postać zużywa Reakcję. Gdy na karcie jest wpisana liczba sztuk, spada o 1. Czat pokazuje opis preparatu i przycisk „Nałóż”, jeśli receptura ma efekt. Na kogo działa preparat, decydujesz sam.*

## Poziom 3 – Czeladnicza Receptura

Twoja Receptura Testowa może być Drugiego Poziomu.

## Poziom 4 – Analiza

Po wykonaniu Przygotowania możesz wybrać jednego przeciwnika – dodaj Intelekt do testów Obrony przeciwko niemu. Nie możesz wybrać dwukrotnie tego samego przeciwnika.

## Poziom 5 – Druga Receptura

Od tej pory, tworząc Receptury Testowe, możesz wykonać 2 zamiast jednej.

## Poziom 6 – Mistrzowska Receptura

Twoja Receptura Testowa może być Trzeciego Poziomu.

## Poziom 7 – Wycofanie

Zawsze po użyciu Preparatu Alchemicznego możesz poruszyć się o 2 metry. Ten ruch nie prowokuje Ataków Okazyjnych.

## Poziom 8 – Ofensywna Analiza

Gdy używasz Analizy, dodaj swój Intelekt do następnego ataku w tej turze. Każde kolejne użycie Przygotowania doda 1 kość do tego Ataku do końca rundy.

*W Foundry: pokaż Analizę na czacie (ikona przy zdolności w zakładce Archetyp). Pierwszy Atak po niej w tej turze ma zaznaczoną pozycję „Ofensywna Analiza” (tyle kości, ile masz Intelektu). Kości za kolejne Przygotowania dodaj w oknie ataku sam.*

## Poziom 9 – Eksperymentalna Receptura

Twoja Receptura Testowa może być Czwartego Poziomu.

## Poziom 10 – Arcyalchemia

Zawsze gdy przygotowujesz preparat alchemiczny, zamiast jednej sztuki tworzysz dwie.
