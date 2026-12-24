---
typ: typ
nazwa: Pan Kotów
archetyp: Władca Bestii
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), nie w twoich.
efekty:
  # Poziom 1 – Koci Skok: Skok (reakcja Komendy), karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: Skok
    koszt: reakcja
    odPoziomu: 1
  # Poziom 2 – Odskok: darmowy Skok, gdy Atak przeciwnika nie trafi towarzysza (do wyboru przy Komendzie).
  - ulga: komenda
    nazwa: Skok
    koszt: darmowa
    zawsze: false
    opis: Gdy Atak przeciwnika nie trafi twojego Kociego Towarzysza.
    odPoziomu: 2
  # Poziom 4 – Pazury: pierwszy Atak po Skoku omija 2 punkty Pancerza (do zaznaczenia w oknie ataku towarzysza).
  - bron: penetracja
    wartosc: 2
    zawsze: false
    towarzysz: rzut
    odPoziomu: 4
  # Poziom 5 – Natarcie (reakcja): Atak towarzysza na trafionego przeciwnika.
  - komenda: atakBezLimitu
    nazwa: Natarcie
    koszt: reakcja
    odPoziomu: 5
  # Poziom 9 – Koci Apetyt: +1 kość do Ataków towarzysza za każdy jego wcześniejszy Atak w tej rundzie.
  - pula: atak
    zaKazde: "Atak towarzysza wcześniej w tej rundzie"
    towarzysz: rzut
    odPoziomu: 9
  # Poziom 10 – Kleszcze: darmowy Skok, gdy ty i towarzysz trafiliście w tej turze tego samego przeciwnika (do wyboru przy Komendzie).
  - ulga: komenda
    nazwa: Skok
    koszt: darmowa
    zawsze: false
    opis: Gdy w tej turze ty i twój Towarzysz trafiliście tego samego przeciwnika.
    odPoziomu: 10
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Kocia Flanka: gdy towarzysz stoi obok ciebie, jego atak wręcz jest jak z Pełnej Flanki (z mapy).
  - skrypt: kociaFlanka
    odPoziomu: 7
  # Poziom 5 – Natarcie: trafienie daje na karcie ataku przycisk „Natarcie” na trafionego.
  - skrypt: natarcie
    odPoziomu: 5
  # Poziom 8 – Przygotowane Natarcie: po Przygotowaniu w tej turze przycisk „Natarcie” także po chybieniu.
  - skrypt: przygotowaneNatarcie
    odPoziomu: 8
  # Poziom 6 – Znikające: po nokaucie od twojego ataku albo ataku towarzysza czat przypomina o Skoku.
  - skrypt: znikajace
    odPoziomu: 6
  # Poziom 10 – Kleszcze: ty i towarzysz trafiliście tego samego przeciwnika w turze, wiadomość w czacie o darmowym Skoku.
  - skrypt: kleszcze
    odPoziomu: 10
---
*W Foundry: Kociego Towarzysza weź z kompendium Bestiariusz, z folderu Kotowate. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Koci Skok

> **Skok** (reakcja Komendy)
> Tej reakcji możesz użyć na początku swojej tury, gdy przeciwnik znajduje się w zasięgu Podstawowego Ruchu twojego Kociego Towarzysza. Tą komendą nakazujesz swojemu towarzyszowi wykonać skok. Postaw Towarzysza na polu sąsiadującym z wybranym przeciwnikiem.

*W Foundry: przycisk „Skok” na liście akcji (reakcja Komendy) ogłasza Skok w czacie. Żeton przesuń sam.*

## Poziom 2 – Odskok

Zawsze gdy Atak przeciwnika nie trafi twojego Kociego Towarzysza (lub nie dojdzie do skutku), może on natychmiast wykonać darmowy Skok na jedno z pól sąsiadujących z tobą.

*W Foundry: gdy Atak przeciwnika nie trafi towarzysza, kliknij przycisk „Skok”. Okno zapyta o koszt: wybierz „Odskok: Darmowa”, a Skok nie zużyje Reakcji. Żeton towarzysza przesuń sam.*

## Poziom 3 – Zespół

Gdy używasz akcji Ruch, możesz wykonać Podstawowy Ruch również swoim Kocim Towarzyszem.

*W Foundry: system tego nie liczy. Przesuń żeton towarzysza sam.*

## Poziom 4 – Pazury

> Pierwszy Atak twojego Kociego Towarzysza po Skoku omija 2 punkty Pancerza przeciwnika.

*W Foundry: okno ataku towarzysza ma pozycję „Pazury (twoje imię)” (przebicie 2 punktów Pancerza). Zaznacz ją przy pierwszym Ataku po Skoku.*

## Poziom 5 – Natarcie

> **Natarcie** (reakcja)
> Jeśli twój atak trafił przeciwnika, możesz poświęcić reakcję, by twój Koci Towarzysz natychmiast wykonał Atak na tego przeciwnika. Przeciwnik musi być w zasięgu twojego towarzysza.

*W Foundry: gdy twój atak trafi, karta ataku ma przy trafionym przycisk „Natarcie”: wskazuje go jako cel i otwiera okno ataku towarzysza, a Komenda zużywa twoją Reakcję. Ten sam przycisk jest na liście akcji (reakcja Komendy). Zasięgu towarzysza system nie sprawdza.*

## Poziom 6 – Znikające

Gdy przeciwnik traci przytomność po ataku twoim bądź twojego Towarzysza, możesz natychmiast wykonać reakcję Skoku lub odskoczyć na jedno z pól sąsiadujących z tobą – jeśli znajdujesz się w zasięgu Podstawowego Ruchu swojego Kociego Towarzysza.

*W Foundry: gdy przeciwnik straci przytomność od obrażeń zadanych z karty ataku twojego albo twojego Towarzysza, czat przypomina o tej zdolności i pisze, czy stoisz w zasięgu Ruchu najbliższego Kociego Towarzysza (żetony na bieżącej scenie). Użyj przycisku „Skok” albo przesuń żeton sam.*

## Poziom 7 – Kocia Flanka

Jeśli Lwi Towarzysz znajduje się na polu sąsiadującym z tobą, jego ataki traktuj tak, jakby atakował z Pełnej Flanki.

*W Foundry: gdy na mapie żeton Lwiego Towarzysza stoi obok twojego, okno jego ataku zaznacza samo pozycję „Flanka”. Bez żetonów na mapie zaznacz ją sam.*

## Poziom 8 – Przygotowane Natarcie

Zawsze po użyciu Przygotowania możesz wykonać Natarcie na dowolnego wroga w zasięgu Zwierzęcego Towarzysza.

*W Foundry: gdy w tej turze użyłeś Przygotowania, karta każdego twojego ataku ma przycisk „Natarcie” także po chybieniu. Na innego wroga użyj „Natarcia” z listy akcji. Zasięgu towarzysza system nie sprawdza.*

## Poziom 9 – Koci Apetyt

Za każdy Atak wykonany przez twojego Zwierzęcego Towarzysza otrzymuje on premię jednej kostki do wszystkich następnych ataków w tej rundzie.

*W Foundry: okno ataku towarzysza ma pozycję „Koci Apetyt (twoje imię)”: wpisz w niej, ile Ataków towarzysz wykonał już w tej rundzie, a system doda tyle kości.*

## Poziom 10 – Kleszcze

> Zawsze gdy w jednej turze ty i twój Towarzysz traficie tego samego przeciwnika, możesz wykonać darmową reakcję Skoku.

*W Foundry: gdy ty i towarzysz traficie w tej turze tego samego przeciwnika, czat o tym pisze. Kliknij wtedy przycisk „Skok” i w oknie kosztu wybierz „Kleszcze: Darmowa”, a Skok nie zużyje Reakcji. Trafienie liczy się po kliknięciu „Zadaj obrażenia” na karcie ataku.*
