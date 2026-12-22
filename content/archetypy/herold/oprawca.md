---
typ: typ
nazwa: Oprawca
archetyp: Herold
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Utrata Woli: −1 kość do Ataku przeciwników dotkniętych Okrzykiem, do końca rundy (jak okrzyk).
  - odPoziomu: 4
    nazwa: Utrata Woli
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: atak
        wartosc: -1
---
## Poziom 1 – Wyzwanie

Zawsze gdy trafiasz Atakiem, możesz w ramach reakcji wykonać Okrzyk Bojowy oparty na Zastraszaniu na trafionego przeciwnika (lub trafionych przeciwników), jeśli znajduje się w zasięgu Okrzyku.

## Poziom 2 – Raban

W ramach Okrzyku możesz wykonać Podstawowy Ruch.

## Poziom 3 – Pognębienie

Każdy ruch Przerażonego przeciwnika w zasięgu twojej broni prowokuje Atak Okazyjny.

## Poziom 4 – Utrata Woli

Przeciwnicy dotknięci twoimi Okrzykami otrzymują karę 1 kostki do Ataku.

*W Foundry: po Okrzyku zostaw zaznaczonych przeciwników, których dotknął, i kliknij przy Utracie Woli w zakładce Archetyp ikonę „Pokaż na czacie”. Przyciski „Nałóż” dają każdemu z nich 1 kość mniej do Ataku do początku twojej następnej tury, czyli tak długo, jak trwa okrzyk. Strona nie mówi, jak długo trwa kara: pytanie do autora.*

## Poziom 5 – Ryk

Możesz wybrać siebie na cel swoich Okrzyków opartych na Zastraszaniu, aby dotknęły wszystkich sąsiadujących z tobą przeciwników.

## Poziom 6 – Rozjuszenie

Możesz wykonać Obelgę na samego siebie – nie musisz pokonywać własnego Hartu – wszystkie sukcesy liczą się jako przebicia.

## Poziom 7 – Wyzywająca Postawa

Po użyciu Przygotowania twoje okrzyki wynikające z Wyzwania są darmowe.

## Poziom 8 – Pogoń

W ramach Okrzyku możesz wykonać akcję Ruchu – musi się ona kończyć na polu sąsiadującym z celem Okrzyku.

## Poziom 9 – Dorżnięcie

Jeśli dotknąłeś przeciwnika dwoma różnymi Okrzykami w jednej turze, możesz natychmiast wykonać na niego darmowy Atak – w ten sposób możesz wykonać tylko jeden darmowy atak na turę.

## Poziom 10 – Rzeźnia

Twoje Pognębienia są darmowe.
