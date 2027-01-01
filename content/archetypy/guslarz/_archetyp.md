---
typ: archetyp
nazwa: Guślarz
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Wywołanie: archetyp daje Podstawową Inwokację od pierwszego poziomu.
  - przedmioty: [Podstawowa Inwokacja]
    odPoziomu: 1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 10 – Trans: w turze z Gusłami Inkantacja nie zmniejsza Koncentracji (do zaznaczenia w oknie).
  - inkantacja: bezKoncentracji
    zawsze: false
    forma: wiara
    odPoziomu: 10
  # Poziom 3 – Wzrost Mocy: Blef o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: blef
    odPoziomu: 3
  # Poziom 6 – Wzrost Mocy: Blef o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: blef
    odPoziomu: 6
  # Poziom 9 – Wzrost Mocy: Blef o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: blef
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Świadoma Inkantacja: karta Ataku Okazyjnego po Inkantacji pisze, że ta zdolność go wyklucza.
  - skrypt: swiadomaInkantacja
    odPoziomu: 7
---
Guślarze, tak jak Kapłani, posługują się Magią Wiary – ich umiejętnością magiczną są Obrządki.

Możesz uczyć się Wezwań i Litanii – twój poziom Charyzmy określa, jaki poziom Wezwań i Litanii możesz poznać.

> **Nieświęta Magia**
> Guślarze wykorzystują Litanie w formach niezgodnych z naukami Kościoła – inkantując Litanie, nie musisz przestrzegać kolejności wypowiadanych Wezwań.

*W Foundry: postać dostaje Podstawową Inwokację z kompendium, gdy osiągnie pierwszy poziom Guślarza. Okno Doksologii sprawdza tylko, czy trzy ostatnie Wezwania pasują do Litanii, bez kolejności.*

## Poziom 1 – Wywołanie

> **Wywołanie** (akcja Inkantacji)
> Wywołanie to akcja zamykająca Inkantację – jej trudność jest równa liczbie Wezwań wypowiedzianych podczas Inkantacji. Wykonując ją, ponownie wywołujesz efekt każdego z wypowiedzianych wezwań w ich podstawowym wymiarze (bez wzmocnień).

*W Foundry: przycisk „Wywołanie” jest na liście akcji i w sekcji Wiara w panelu Magia. Okno testu ma Trudność równą liczbie Wezwań wypowiedzianych w Litanii. Po udanym teście karta w czacie ma „Nałóż” przy każdym Wezwaniu, bez Wzmocnień, a Litania się kończy.*

## Poziom 2 – Gusła

> **Gusła **(reakcja)
> Tej reakcji możesz użyć tylko w odpowiedzi na udaną inkantację Wezwania, aby dodać 1 Wzmocnienie wszystkim dotkniętym nim celom.

*W Foundry: kliknij „Gusła” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Na karcie Wezwania zwiększ pole „Liczba Wzmocnień” o 1, zaznacz wszystkie cele i kliknij „Nałóż” jeszcze raz. Nowy efekt zastąpi poprzedni, więc Wzmocnienia się nie sumują, a obrażenia Wezwania drugi raz nie dochodzą: różnicę obrażeń ze Wzmocnienia MG zadaje ręcznie.*

## Poziom 3 – Wzrost Mocy

Podnieś poziom umiejętności Blef o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Blef” przy tej zdolności. Karta podniesie poziom Blefu o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Piętno

> **Piętno **(reakcja Guseł)
> Tej reakcji możesz użyć tylko w odpowiedzi na udaną inkantację Wezwania – wybierz jedną postać dotkniętą twoim ostatnim Wezwaniem i dodaj do niego 2 Wzmocnienia.

*W Foundry: kliknij „Piętno” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Na karcie Wezwania zwiększ pole „Liczba Wzmocnień” o 2, zaznacz tylko wybraną postać i kliknij „Nałóż” jeszcze raz. Nowy efekt zastąpi poprzedni, ale obrażenia Wezwania drugi raz nie dochodzą: różnicę obrażeń z dodanych Wzmocnień MG zadaje ręcznie.*

## Poziom 5 – Guślarski Taniec

Zawsze gdy wykonujesz akcję Guseł, możesz wykonać Podstawowy Ruch.

*W Foundry: po Gusłach przesuń żeton sam. Ten ruch nie zużywa Akcji, więc nie klikaj akcji Ruchu na liście.*

## Poziom 6 – Wzrost Mocy

Podnieś poziom umiejętności Blef o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Blef” przy tej zdolności. Karta podniesie poziom Blefu o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Świadoma Inkantacja

Gdy wykonujesz akcję Inkantacji, nie prowokujesz Ataku Okazyjnego.

*W Foundry: w walce, gdy inkantujesz obok uzbrojonego przeciwnika, czat pokazuje kartę z jego imieniem i z tym, że ta zdolność wyklucza Atak Okazyjny, więc na karcie nie ma przycisku ataku. Bez żetonów na mapie karty nie ma: przypomnij wtedy o zdolności MG.*

## Poziom 8 – Potężne Piętno

Gdy używasz Piętna, dodaj 3 zamiast 2 Wzmocnień do ostatniego Wezwania.

*W Foundry: przy Piętnie zwiększ pole „Liczba Wzmocnień” na karcie Wezwania o 3 zamiast o 2.*

## Poziom 9 – Wzrost Mocy

Podnieś poziom umiejętności Blef o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Blef” przy tej zdolności. Karta podniesie poziom Blefu o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Trans

W turze, w której używasz akcji Guseł, nie tracisz Koncentracji.

*W Foundry: okno Inkantacji Wiary ma pozycję „Trans”. Zaznacz ją w turze, w której używasz Guseł albo zamierzasz ich użyć: Koncentracja nie spadnie.*
