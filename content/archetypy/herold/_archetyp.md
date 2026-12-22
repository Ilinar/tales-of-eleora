---
typ: archetyp
nazwa: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 5 – Silny Krzyk: wzmocnienie okrzyku wymaga 2 sukcesów zamiast 3.
  - trudnosc: okrzyk
    wartosc: 1
    odPoziomu: 5
  # Poziom 10 – Przemowa: pierwszy Okrzyk w turze bez Akcji (pozycja kosztu w oknie Okrzyku).
  - ulga: okrzyk
    koszt: bezAkcji
    okres: tura
    odPoziomu: 10
  # Poziom 7 – Przygotowanie Głosu: 3 kości do pierwszego Okrzyku po Przygotowaniu.
  - pula: okrzyk
    wartosc: 3
    zawsze: false
    gdy: pierwszyOkrzykPoPrzygotowaniu
    odPoziomu: 7
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Okrzyk Obronny: +1 Obrony do końca twojej tury za każdy użyty Okrzyk (liczba w polu „Ile razy”).
  - odPoziomu: 4
    nazwa: Okrzyk Obronny
    tury: 1
    koniec: turaUzywajacego
    efekty:
      - statystyka: obrona
        wartosc: 1
        rosnie: true
---
## Poziom 1 – Doniosły Głos

Twoje Okrzyki otrzymują dodatkowe 3 metry zasięgu.

## Poziom 2 – Przybycie

W ramach Okrzyków możesz poruszyć się o 1 metr.

## Poziom 3 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

## Poziom 4 – Okrzyk Obronny

Każdy użyty Okrzyk zwiększa twoją Obronę o 1 do końca Tury.

*W Foundry: po Okrzyku kliknij przy Okrzyku Obronnym w zakładce Archetyp ikonę „Pokaż na czacie”, a w czacie „Nałóż na siebie”: Obrona +1 do końca twojej tury. Po drugim Okrzyku w tej turze zrób to jeszcze raz i wpisz 2 w polu „Ile razy”, bo nowy efekt zastępuje poprzedni. Gdy krzyczysz w cudzej turze (reakcja Okrzyku), efekt trwa do końca twojej następnej tury; usuń go wtedy z karty sam na końcu tamtej tury.*

## Poziom 5 – Silny Krzyk

Wzmocnienia twoich okrzyków wymagają 2 sukcesów.

## Poziom 6 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

## Poziom 7 – Przygotowanie Głosu

Po użyciu Przygotowania otrzymasz 3 kostki do następnego Okrzyku.

*W Foundry: pierwszy Okrzyk po Przygotowaniu w tej turze ma w oknie Okrzyku zaznaczoną pozycję „Przygotowanie Głosu” (3 kości).*

## Poziom 8 – Dwa Słowa

Od tej pory twoje okrzyki mogą mieć 2 cele.

## Poziom 9 – Wzrost Mocy

Podnieś poziom jednej z umiejętności przypisanych do Charyzmy (z wyjątkiem Magii), o ile pozwala ci na to poziom atrybutu.

## Poziom 10 – Przemowa

Pierwszy Okrzyk w każdej turze nie zużywa akcji.

*W Foundry: w oknie Okrzyku jest pozycja „Przemowa: Darmowa”. Przy pierwszym Okrzyku w turze jest zaznaczona sama i Okrzyk nie zużywa Akcji. Okrzyki w turze system liczy tylko w trakcie walki.*
