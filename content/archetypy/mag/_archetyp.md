---
typ: archetyp
nazwa: Mag
wymagania: Zdolność – Czytanie i Pisanie
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 2 – Ulubione Słowo: +2 kości przy Inkantacji wybranego Słowa Mocy (pozycja do zaznaczenia w oknie).
  - pula: magia
    wartosc: 2
    zawsze: false
    forma: arkana
    odPoziomu: 2
  # Poziom 8 – Ciągłość Inkantacji: druga Inkantacja w rundzie nie zużywa Koncentracji (pozycja do zaznaczenia w oknie).
  - inkantacja: bezKoncentracji
    zawsze: false
    odPoziomu: 8
  # Poziom 3 – Wzrost Mocy: Arkana o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: arkana
    odPoziomu: 3
  # Poziom 6 – Wzrost Mocy: Arkana o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: arkana
    odPoziomu: 6
  # Poziom 9 – Wzrost Mocy: Arkana o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: arkana
    odPoziomu: 9
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 4 – Bezpieczne Czarowanie: +1 kość do Obrony do początku twojej następnej tury.
  - odPoziomu: 4
    nazwa: Bezpieczne Czarowanie
    tury: 1
    koniec: nastepnaTuraUzywajacego
    efekty:
      - pula: obrona
        wartosc: 1
# Przedmioty z kompendium dodawane raz, gdy postać osiągnie poziom.
przedmioty:
  # Poziom 1: Podstawowa Formuła z kompendium Arkana.
  - przedmioty: [Podstawowa Formuła]
    odPoziomu: 1
---
Wykupując archetyp Maga dostajesz dostęp do Magii Arkanów – twoją umiejętnością magiczną są Arkana. Od tego momentu postać może korzystać z Języka Magii, uczyć się Słów Mocy (twój poziom Intelektu określa, jaki poziom Słów Mocy możesz poznać) i otrzymuje dostęp do Podstawowej Formuły zaklęcia:

> **Intencja > Projekcja > Alokacja**

*W Foundry: postać dostaje Podstawową Formułę z kompendium, gdy osiągnie pierwszy poziom Maga.*

## Poziom 1 – Magiczne Gesty

Początkujący adepci magii, aby lepiej się skupić i dokładnie wypowiedzieć dane słowo, często uczą się magicznych gestów.

> **Magiczne Gesty **(reakcja)
> Gdy wykonujesz akcję Inkantacji, możesz wykonać tę reakcję, aby akcja ta nie zmniejszała Koncentracji.

*W Foundry: kliknij „Magiczne Gesty” na liście reakcji przed Inkantacją. Przycisk zużywa Reakcję, a następna Inkantacja nie zmniejszy Koncentracji. Drugie kliknięcie przed Inkantacją cofa gesty i oddaje Reakcję.*

## Poziom 2 – Ulubione Słowo

Wybierz jedno ze znanych sobie Słów Mocy – od tej pory, zawsze gdy je Inkantujesz, otrzymujesz premię 2 kostek do testu.

*W Foundry: w oknie Inkantacji Słowa Mocy jest pozycja „Ulubione Słowo” (+2 kości). Zaznacz ją, gdy inkantujesz wybrane słowo. Jeśli wpiszesz nazwę słowa w polu „Nazwa zaklęcia” efektu tej zdolności na karcie, pozycja pojawi się tylko przy tym słowie.*

## Poziom 3 – Wzrost Mocy

Podnieś poziom umiejętności Arkana o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Arkana” przy tej zdolności. Karta podniesie poziom Arkanów o 1 i nie policzy za ten poziom PD. Limit z poziomu atrybutu sprawdź sam.*

## Poziom 4 – Bezpieczne Czarowanie

Gdy Inkantujesz Słowo Mocy, dodaj premię 1 kostki do swojej Obrony do początku twojej następnej tury.

*W Foundry: po Inkantacji Słowa Mocy kliknij przy tej zdolności w zakładce Archetyp ikonę „Pokaż na czacie”, a potem w czacie „Nałóż na siebie”. Premia trwa do początku twojej następnej tury. Kolejne nałożenie nie dodaje drugiej kości, tylko odnawia czas.*

## Poziom 5 – Szybki Prefiks

Możesz rzucać Wolne Słowa w reakcji.

*W Foundry: przy Wolnym Słowie kliknij przycisk Inkantacji w reakcji (R). System nie sprawdza, czy masz tę zdolność.*

## Poziom 6 – Wzrost Mocy

Podnieś poziom umiejętności Arkana o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Arkana” przy tej zdolności. Karta podniesie poziom Arkanów o 1 i nie policzy za ten poziom PD. Limit z poziomu atrybutu sprawdź sam.*

## Poziom 7 – Świadoma Inkantacja

Gdy wykonujesz akcję Inkantacji, nie prowokujesz Ataku Okazyjnego.

*W Foundry: system nie pilnuje Ataków Okazyjnych. Przypomnij o tej zdolności MG, gdy przeciwnik chce cię tak zaatakować w czasie Inkantacji.*

## Poziom 8 – Ciągłość Inkantacji

Twoja druga akcja Inkantacji w rundzie, która powinna zużyć Koncentrację, nie zużywa jej.

*W Foundry: okno Inkantacji ma pozycję „Ciągłość Inkantacji”, która zachowuje Koncentrację. Zaznacz ją przy drugiej Inkantacji w rundzie; system nie liczy, która to Inkantacja.*

## Poziom 9 – Wzrost Mocy

Podnieś poziom umiejętności Arkana o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Arkana” przy tej zdolności. Karta podniesie poziom Arkanów o 1 i nie policzy za ten poziom PD. Limit z poziomu atrybutu sprawdź sam.*

## Poziom 10 – Nieugięta Wola

Gdy używasz Zduszenia, nie musisz wykonywać testu – od teraz zawsze możesz Zdusić tyle Obrażeń, ile masz poziomów Woli.

*W Foundry: system nie zna Zduszenia. Zmniejsz otrzymane obrażenia o poziom Woli sam, bez testu.*
