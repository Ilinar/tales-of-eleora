---
typ: typ
nazwa: Brązowi Magowie
archetyp: Mag
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Ludzki Intelekt: Intelekt do testów Walki Wręcz w Przemianie (działa po zaznaczeniu warunku na karcie).
  - pula: walkaWrecz
    wartosc: 1
    naPoziom: intelekt
    zawsze: false
    odPoziomu: 2
  # Poziom 4 – Ulubiony Kształt: Trudność wybranego Słowa Transformacji o 2 niższa (pozycja do zaznaczenia w oknie).
  - trudnosc: magia
    wartosc: 2
    zawsze: false
    forma: arkana
    grupa: projekcje-transformacji
    odPoziomu: 4
  # Poziom 10 – Intuicyjna Przemiana: Trudność Słów Transformacji niższa o poziom Intuicji.
  - trudnosc: magia
    wartosc: 1
    naPoziom: intuicja
    forma: arkana
    grupa: projekcje-transformacji
    odPoziomu: 10
# Warunki do zaznaczenia na karcie (zakładka Archetyp, przy zdolności).
warunki:
  # Poziom 2 – Ludzki Intelekt: działa tylko w Przemianie.
  - warunek: w Przemianie
    odPoziomu: 2
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 3 – Nieuchwytna Forma: +2 Obrony za każde słowo Transformacji do końca rundy (liczbę wpisuje gracz przy „Nałóż”).
  - odPoziomu: 3
    nazwa: Nieuchwytna Forma
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - statystyka: obrona
        wartosc: 2
        rosnie: true
  # Poziom 6 – Wzmocniona Przemiany: za każde Wzmocnienie Przemiany 1 poziom atrybutu fizycznego (rozdział wpisuje
  # gracz przy „Nałóż”) do końca zaklęcia.
  - odPoziomu: 6
    nazwa: Wzmocniona Przemiana
    tury: 0
    trwaDo: zaklecie
    efekty:
      - poziomAtrybutu: fizyczneLiczby
        wartosc: 1
        rosnie: true
  # Poziom 9 – Powrót do zdrowia: 1 punkt życia za każde Przebicie testu Zamknięcia Formuły Welesa (liczba w polu „Ile razy”).
  - odPoziomu: 9
    nazwa: Powrót do zdrowia
    obrazenia:
      # Zwykłe leczenie: zasada nie mówi, że to Wyleczone Magią (docs/DO-DECYZJI.md, „Liczenie: wynik ataku”).
      - typ: leczenieZwykle
        wartosc: 1
        rosnie: true
# Skrypty zdolności (odPoziomu: poziom zdolności).
skrypty:
  # Poziom 5 – Nieustająca Przemiana: Słowo Transformacji w reakcji bez ostrzeżenia (inaczej okno Inkantacji ostrzega).
  - skrypt: nieustajacaPrzemiana
    odPoziomu: 5
  # Poziom 9 – Powrót do zdrowia: Zamknięcie Formuły Welesa daje kartę „Nałóż” z leczeniem za Przebicia.
  - skrypt: powrotDoZdrowia
    odPoziomu: 9
# Przedmioty z kompendium dodawane raz, gdy postać osiągnie poziom.
przedmioty:
  # Poziom 1 – Magia Przemiany: Intencja Przemiana i Formuła Welesa z kompendium Arkana.
  - przedmioty: [Przemiana, Formuła Welesa]
    odPoziomu: 1
---
## Poziom 1 – Magia Przemiany

Brązowi Magowie na pierwszym poziomie uczą się Intencji – Przemiany i otrzymują dostęp do Słów Transformacji, których można użyć tylko po Inkantacji Słowa Przemiana, by zastąpić słowa Projekcji. Ponadto otrzymują dostęp do Formuły Welesa.

Formuła ta rozpoczyna się od wybrania celu, a następnie poddania go intencji Przemiany, by później za pomocą kolejnych Słów Transformacji w mgnieniu oka przemieniać cel. Zaklęcie kończy się, jeśli zostanie zerwane, lub słowem Zamknięcia.

Żadne Słowo Transformacji nie może być użyte dwa razy podczas jednej Formuły.

> **Alokacja** >**Przemiana **> ** ****Słowo Transformacji** (+)** > Słowo Zamknięcia **

### Przemiana (Słowo Intencji)

**Rodzaj: Zaklęcie Wpływu**

Poziom: 2

Ta intencja pozwala przemienić dotkniętego zaklęciem bądź jego część (np. same kończyny) w kształt wybrany słowem Transformacji. Przemiana utrzymuje się, póki zaklęcie nie zostanie zerwane.

**Wzmocnienie:** Każde wzmocnienie zwiększa Koncentrację Maga o 1.

*W Foundry: postać dostaje z kompendium Intencję Przemiana i Formułę Welesa, gdy osiągnie ten poziom. Słowa Transformacji dodaj na kartę sam z kompendium „Arkana”.*

## Poziom 2 – Ludzki Intelekt

Gdy używasz Walki Wręcz w ramach Przemiany, możesz dodać swój Intelekt do testów Ataku.

*W Foundry: zaznacz przy tej zdolności w zakładce Archetyp pole „w Przemianie”, gdy jesteś przemieniony. Wtedy testy Walki Wręcz dostają tyle kości, ile masz Intelektu. Po końcu Przemiany odznacz pole.*

## Poziom 3 – Nieuchwytna Forma

Każde użycie słowa transformacji zwiększa twoją Obronę o 2 do końca rundy.

*W Foundry: po słowie Transformacji kliknij przy tej zdolności w zakładce Archetyp ikonę „Pokaż na czacie”, wpisz w czacie, ile słów Transformacji wypowiedziałeś w tej rundzie, i kliknij „Nałóż na siebie”. Nowe nałożenie zastępuje stare, więc za każdym razem wpisuj całą liczbę.*

## Poziom 4 – Ulubiony Kształt

Każdy Brązowy Mag prędzej czy później wybiera jedno słowo Transformacji (lub jeden rodzaj bestii w przypadku słowa Kształt Bestii), które staje się jego ulubionym. Wybierz dowolne słowo Transformacji – jego trudność jest o 2 mniejsza.

*W Foundry: okno Inkantacji Słowa Transformacji ma pozycję „Ulubiony Kształt” (Trudność −2). Zaznacz ją przy wybranym słowie. Jeśli wpiszesz nazwę słowa w polu „Nazwa zaklęcia” efektu tej zdolności na karcie, pozycja pojawi się tylko przy tym słowie.*

## Poziom 5 – Nieustająca Przemiana

Jeśli jesteś pod wpływem Przemiany, możesz w ramach reakcji Inkantować jedno ze słów Transformacji.

*W Foundry: przy słowie Transformacji kliknij przycisk Inkantacji w reakcji (R). Postać bez tej zdolności dostaje w oknie Inkantacji ostrzeżenie. Tego, czy jesteś pod wpływem Przemiany, system nie sprawdza.*

## Poziom 6 – Wzmocniona Przemiany

Za każde Wzmocnienie słowa Przemiana możesz na czas trwania przemiany podnieść o jeden poziom jeden ze swoich atrybutów fizycznych (Siła, Zręczność, Krzepa).

*W Foundry: po Inkantacji Przemiany kliknij przy tej zdolności w zakładce Archetyp ikonę „Pokaż na czacie”, wpisz w czacie w polu „Ile razy” liczbę Wzmocnień Przemiany i kliknij „Nałóż na siebie”. W okienku rozdziel poziomy między Siłę, Zręczność i Krzepę: karta sama przeliczy to, co z nich wynika, a efekt zniknie, gdy zaklęcie się skończy albo zostanie zerwane. Gdy w chwili kliknięcia żadne twoje zaklęcie już nie trwa, efekt nie ma limitu tur: usuń go z karty sam.*

## Poziom 7 – Zwierzęca Gotowość

Zawsze gdy użyjesz dwóch różnych akcji, do których dostęp otrzymujesz w wyniku Przemiany, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: system tego nie liczy. Zdolności „po Przygotowaniu” stosuj wtedy tak, jakbyś je wykonał.*

## Poziom 8 – Znajomość Kształtów

Możesz przemienić się w bestie o 2 poziomy wyższe, niż wskazuje twój Intelekt.

*W Foundry: system nie sprawdza poziomu bestii przy Kształcie Bestii. Pilnujesz tego ty i MG.*

## Poziom 9 – Powrót do zdrowia

Gdy Zamykasz formułę Welesa, za każde przebicie w teście inkantacji odzyskujesz 1 punkt życia.

*W Foundry: po udanym Zamknięciu Formuły Welesa z Przebiciami czat pokazuje kartę z przyciskiem „Nałóż” i liczbą Przebić w polu „Ile razy”. Kliknij „Nałóż”: system wyleczy ci tyle punktów życia.*

## Poziom 10 – Intuicyjna Przemiana

Od tej pory Trudność Słów Transformacji jest pomniejszona o Poziom twojej Intuicji.

*W Foundry: okno Inkantacji Słowa Transformacji obniża Trudność o poziom Intuicji (najniżej do 1).*
