---
typ: archetyp
nazwa: Kapłan
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 5 – Potężna Inwokacja: 1 darmowe Wzmocnienie każdej Inwokacji (pozycja w oknie Inkantacji).
  - inkantacja: wzmocnienie
    wartosc: 1
    forma: wiara
    grupa: inwokacja
    odPoziomu: 5
  # Poziom 8 – Potężna Inwokacja: drugie darmowe Wzmocnienie Inwokacji (razem z poziomem 5 dwa).
  - inkantacja: wzmocnienie
    wartosc: 1
    forma: wiara
    grupa: inwokacja
    odPoziomu: 8
  # Poziom 10 – Głos Boga: 1 darmowe Wzmocnienie Błogosławieństw, czyli Inwokacji i Wezwań Błogosławieństwa.
  - inkantacja: wzmocnienie
    wartosc: 1
    forma: wiara
    grupa: inwokacja
    odPoziomu: 10
  - inkantacja: wzmocnienie
    wartosc: 1
    forma: wiara
    grupa: blogoslawienstwo
    odPoziomu: 10
  # Poziom 3 – Wzrost Mocy: Perswazja o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: perswazja
    odPoziomu: 3
  # Poziom 6 – Wzrost Mocy: Perswazja o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: perswazja
    odPoziomu: 6
  # Poziom 9 – Wzrost Mocy: Perswazja o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: perswazja
    odPoziomu: 9
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Ofiarowanie: archetyp daje Podstawową Inwokację od pierwszego poziomu.
  - przedmioty: [Podstawowa Inwokacja]
    odPoziomu: 1
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 2 – Łaska: wybrany przy „Nałóż” atrybut o 2 poziomy wyższy do początku następnej tury Kapłana, razem
  # ze znacznikiem „Łaska” (Święty Pasterz, Podwójnie Błogosławiony: darmowe Wzmocnienie Wezwań dla postaci z Łaską).
  # Pomazaniec Boży i Nieustająca Łaska przedłużają ten efekt skryptem.
  - odPoziomu: 2
    nazwa: Łaska
    tury: 1
    koniec: nastepnaTuraUzywajacego
    znacznik: true
    efekty:
      - poziomAtrybutu: wybrany
        wartosc: 2
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Świadoma Inkantacja: karta Ataku Okazyjnego po Inkantacji pisze, że ta zdolność go wyklucza.
  - skrypt: swiadomaInkantacja
    odPoziomu: 7
---
Wykupując ten Archetyp możesz uczyć się Litanii i otrzymujesz dostęp do Świętej Magii – twoją umiejętnością magiczną są Obrządki.

Możesz uczyć się Wezwań i Litanii – twój poziom Charyzmy określa, jaki poziom Wezwań i Litanii możesz poznać.

> **Święta Magia**
> Gdy inkantujesz Wezwania, ich efekt (w podstawowej formie – bez wzmocnień) jest ponawiany na początku każdej twojej tury aż do zamknięcia zaklęcia. Kapłan nie może skończyć Inkantacji inaczej niż za pomocą Doksologii.

*W Foundry: postać dostaje Podstawową Inwokację z kompendium, gdy osiągnie pierwszy poziom Kapłana. Gdy trwa Litania, na początku każdej twojej tury czat pokazuje kartę z przyciskiem „Nałóż” przy każdym wypowiedzianym Wezwaniu, bez Wzmocnień: zaznacz postacie, które stoją teraz w obszarze Inwokacji, i nałóż Wezwania jeszcze raz. Zmrożenie i Osłabienie rosną wtedy o 1 poziom, najwyżej do 3. Okno Doksologii ostrzega, gdy Wezwania nie padły w kolejności Litanii.*

## Poziom 1 – Ofiarowanie

> **Ofiarowanie **(akcja Interakcji)
> Ta akcja pozwala ci złożyć ofiarę Svarowi. Możesz jej użyć tylko przed rozpoczęciem inkantacji zaklęcia – twoja Koncentracja rośnie o 2.

*W Foundry: na liście akcji jest przycisk „Ofiarowanie”. Kliknij go przed pierwszą Inkantacją zaklęcia: Koncentracja rośnie o 2, a karta w czacie podaje nową wartość. Gdy zaklęcie już trwa, karta o tym pisze, a Koncentracja się nie zmienia.*

## Poziom 2 – Łaska

> **Łaska** (reakcja)
> Możesz wykonać tę reakcję, aby na jedną rundę podnieść o 2 poziomy jeden dowolny atrybut jednej postaci.

*W Foundry: wskaż postać klawiszem T i kliknij „Łaska” na liście reakcji. System zużyje Reakcję, a karta w czacie ma przycisk „Nałóż”, który daje tej postaci efekt „Łaska” do początku twojej następnej tury. Po kliknięciu „Nałóż” wybierz atrybut: jest wyższy o 2 poziomy, a karta postaci sama przelicza to, co z niego wynika. Gdy efekt minie, poziom wraca. Z tego efektu korzystają Święty Pasterz (Kapelan) i Podwójnie Błogosławiony (Żerca).*

## Poziom 3 – Wzrost Mocy

Podnieś poziom umiejętności Perswazja o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Perswazja” przy tej zdolności. Karta podniesie poziom Perswazji o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Niosący Światło

Zawsze gdy Inwokujesz Litanię, możesz wykonać darmowy Podstawowy Ruch. Ten Ruch wykonaj po rozliczeniu akcji inkantacji.

*W Foundry: po Inwokacji przesuń żeton sam. Ten ruch nie zużywa Akcji, więc nie klikaj akcji Ruchu na liście.*

## Poziom 5 – Potężna Inwokacja

Od tej pory, zawsze gdy uda ci się inkantacja Inwokacji, możesz dodać do niej jedno darmowe Wzmocnienie.

*W Foundry: okno Inkantacji Inwokacji dolicza darmowe Wzmocnienie do pola „Liczba Wzmocnień”. Odznacz pozycję, jeśli go nie chcesz.*

## Poziom 6 – Wzrost Mocy

Podnieś poziom umiejętności Perswazja o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Perswazja” przy tej zdolności. Karta podniesie poziom Perswazji o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Świadoma Inkantacja

Gdy wykonujesz akcję Inkantacji, nie prowokujesz Ataku Okazyjnego.

*W Foundry: w walce, gdy inkantujesz obok uzbrojonego przeciwnika, czat pokazuje kartę z jego imieniem i z tym, że ta zdolność wyklucza Atak Okazyjny, więc na karcie nie ma przycisku ataku. Bez żetonów na mapie karty nie ma: przypomnij wtedy o zdolności MG.*

## Poziom 8 – Potężna Inwokacja

Od tej pory, zawsze gdy uda ci się inkantacja Inwokacji, możesz dodać do niej dwa darmowe Wzmocnienia.

*W Foundry: ta zdolność dokłada drugie darmowe Wzmocnienie do tego z poziomu 5.*

## Poziom 9 – Wzrost Mocy

Podnieś poziom umiejętności Perswazja o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Perswazja” przy tej zdolności. Karta podniesie poziom Perswazji o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Głos Boga

Twoje Błogosławieństwa (zarówno Inwokacje, jak i Wezwania) zawsze otrzymują jedno darmowe Wzmocnienie.

*W Foundry: okno Inkantacji Inwokacji i Wezwania Błogosławieństwa dolicza jedno darmowe Wzmocnienie do pola „Liczba Wzmocnień”.*
