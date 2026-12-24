---
typ: plemie
nazwa: Rzeczniacy
jezyki: "Panorski, wstępnie wszystkie dialekty"
umiejetnosci:
  akrobatyka: 1
  handel: 1
  blef: 1
premie:
  - umiejetnosc: akrobatyka
    nazwa: "Pewna Noga: Trudny Teren"
    wartosc: 1
# Efekty cech do wyboru: „opcja” to nazwa cechy z nagłówka „### …” pod „## Wybór – Pochodzenie”.
# Działają tylko u postaci, która wybrała to pochodzenie.
efekty:
  # Lwia Brawura (Leorianin): 3 Kości Brawury na tydzień, wracają po każdym Odpoczynku (licznik w zakładce Bitwa).
  - statystyka: brawura
    wartosc: 3
    opcja: "Lwia Brawura (Leorianin)"
  # Krwią i Blizną (Panorianin): +1 kość do Ataku i Obrony za każde stracone 4 punkty życia.
  - pula: atak
    zaKazde: straconeZdrowie
    coIle: 4
    opcja: "Krwią i Blizną (Panorianin)"
  - pula: obrona
    zaKazde: straconeZdrowie
    coIle: 4
    opcja: "Krwią i Blizną (Panorianin)"
  # Ławica (Starorzeczny): +1 kość do Ataku i Obrony za każdego sojusznika obok (z mapy albo wpisanego).
  - pula: atak
    zaKazde: sojusznicyObok
    opcja: "Ławica (Starorzeczny)"
  - pula: obrona
    zaKazde: sojusznicyObok
    opcja: "Ławica (Starorzeczny)"
  # Gniew Rzeki (Bereg): reakcja Gniew Morza z ramki podświetlona w pierwszej rundzie walki; użycie kładzie Szał,
  # który mija po rundzie bez ataku.
  - reakcja: Gniew Morza
    gdy: pierwszaRunda
    opcja: "Gniew Rzeki (Bereg)"
  # Najwierniejsi (Smołycz): darmowy test Hartu o Trudności 2 przed Przypadłością (podświetlony raz na rundę)
  # i −1 kość do Hartu za każde użycie w tej walce (liczy pamięć walki).
  - darmowe: unikPrzypadlosci
    nazwa: Najwierniejsi
    opis: Raz na rundę, gdy masz otrzymać Przypadłość, test Hartu o Trudności 2; zdany unika jej.
    gdy: razNaRunde
    opcja: "Najwierniejsi (Smołycz)"
  - pula: hart
    wartosc: -1
    zaKazde: unikPrzypadlosciWalka
    opcja: "Najwierniejsi (Smołycz)"
  # A co u ciebie?: Plotkowanie w czasie Odpoczynku, kara 2 kostek w obu testach (pozycje do zaznaczenia).
  - pula: odpoczynek
    wartosc: -2
    zawsze: false
    nazwa: A co u ciebie?
  - pula: plotkowanie
    wartosc: -2
    zawsze: false
    nazwa: A co u ciebie?
  # Napad (Khar): pierwszy Ruch w walce bez Akcji (sam, przy przycisku „Ruch” na liście akcji).
  - ulga: akcja
    nazwa: Ruch
    koszt: bezAkcji
    okres: walka
    opcja: "Napad (Khar)"
  # Napad (Khar): po przeciwniku, który stracił przytomność od twojego ataku, następny Ruch też bez Akcji.
  - ulga: akcja
    nazwa: Ruch
    koszt: bezAkcji
    zawsze: false
    gdy: poNokaucie
    opcja: "Napad (Khar)"
  # Odruch (Mazar): pierwsza Interakcja w walce bez Akcji (sama, przy przycisku „Interakcja” na liście akcji).
  - ulga: akcja
    nazwa: Interakcja
    koszt: bezAkcji
    okres: walka
    opcja: "Odruch (Mazar)"
  # Odruch (Mazar): po przeciwniku, który stracił przytomność od twojego ataku, następna Interakcja też bez Akcji.
  - ulga: akcja
    nazwa: Interakcja
    koszt: bezAkcji
    zawsze: false
    gdy: poNokaucie
    opcja: "Odruch (Mazar)"
  # Dziki Ruch (Turianin): raz w turze akcja w ramach reakcji (Reakcja → Akcja), 1 poziom Zmęczenia w efekcie
  # „Wyczerpanie” do końca następnej tury (pozycja na liście reakcji).
  - darmowe: akcjaZaReakcje
    nazwa: Dziki Ruch
    opis: Raz podczas swojej tury. Każde użycie dodaje 1 poziom Wyczerpania do końca następnej tury.
    opcja: "Dziki Ruch (Turianin)"
wyborEkwipunku:
  - nazwa: Trofeum Przewodnika
    gdy: "Trofeum Przewodnika (Luborianin)"
    opcje: ["Trofeum z Rysia", "Trofeum z Wilka", "Trofeum z Niedźwiedzia", "Trofeum z Jelenia", "Trofeum z Dzika", "Trofeum z Żubra"]
  # Lwia Brawura (leorskie pochodzenie): pierwszy Brawurowy Popis jest darmowy (0 PD).
  - nazwa: Darmowy Brawurowy Popis
    gdy: "Lwia Brawura (Leorianin)"
    opcje: ["Brawurowy Popis: A masz!", "Brawurowy Popis: Mam Was!", "Brawurowy Popis: Miałem to przygotowane!", "Brawurowy Popis: Nie rozproszysz mnie!", "Brawurowy Popis: Niedoczekanie twoje!", "Brawurowy Popis: Nigdy mnie nie trafisz!", "Brawurowy Popis: Widzę twój słaby punkt!", "Brawurowy Popis: Zaraz cię dorwę!"]
---
Rzeczniacy są najmłodszym z ludów Panleorii, powstałym z mieszaniny innych plemion. Nie mają własnej ziemi ani dialektu, za to – jako że ich przodkowie pochodzili z różnych plemion – potrafią dogadać się z każdym i mają wrodzoną łatwość do języków.

Rzeczniaków łączy jedna wspólna cecha – wszyscy mieszkają wzdłuż wielkich rzek Panleorii i zwykle żyją z żeglugi i kupiectwa. Jedynym miejscem, które z całą pewnością można nazwać ziemią Rzeczniaków, jest miasto-wyspa Wystryk. Choć przodkowie Rzeczniaków pochodzili z różnych plemion, setki lat wspólnej historii sprawiły, że narodziła się w nich wspólna tożsamość i świadomość odrębności.

Ponieważ Rzeczniacy spędzają większość życia na łodziach, przewożąc towary wzdłuż rzek i handlując nimi, każdy z nich świetnie pływa. Walcząc z rzecznymi piratami i wodnymi bestiami, Rzeczniacy nauczyli się świetnie walczyć w zwarciu na małych przestrzeniach swych tratew i galarów.

Rzeczniacy uwielbiają się targować i traktują to jako rozrywkę i formę uprzejmości wobec handlarza. Zwyczaj ten jest tak silny, że potrafią się targować o wszystko – to ich sposób na poznawanie ludzi czy ustalanie zasad; cecha ta znajduje odbicie także w języku – na terenie Panleorii często używa się dwóch zwrotów – „Targować się jak Rzeczniak” i „Targować się jak na Rzeczniaka przystało”.

Symbolem Rzeczniaków jest złoty sum na jasnozielonym tle.

- **Język Rzeczniaków** – Rzeczniacy nie mają własnego dialektu i zwykle posługują się językiem panorskim, wtrącając do niego słowa z różnych języków. Życie Rzeczniaków jest skupione na wielkich rzekach, którymi poruszają się ludzie z wszystkich plemion Panleorii. Rzeczniackie dzieci od urodzenia uczą się wielu dialektów i w naturalny sposób je rozumieją. Rzeczniacy rozpoczynają grę z umiejętnością mówienia po Panorsku i ze wstępną umiejętnością mówienia we wszystkich dialektach Panleorii.

## Cecha – Pewna Noga

Zaczynasz grę z umiejętnością Akrobatyka na 1 poziomie. Otrzymujesz premię 1 kostki do testów na Trudnym Terenie.

*W Foundry: Akrobatykę na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Na Trudnym Terenie zaznacz w oknie testu Akrobatyki pozycję „Pewna Noga: Trudny Teren”, a w innym teście wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Rzeczniackim Targiem

Rzeczniacy są znani ze swojego zamiłowania do targowania, które można nazwać tradycją ludzi rzek. Zaczynasz grę z umiejętnościami Handel i Blef na 1 poziomie. Gdy się targujesz, możesz przyjąć karę 1 kostki i ponownie wykonać rzut na Handel. Gdy targujesz się z innym Rzeczniakiem, przy pierwszym przerzucie nie otrzymujesz tej kary.

*W Foundry: Handel i Blef na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Przerzut wykonaj ponownie z karty postaci i wpisz w polu „Dodatkowe kości” −1 przy pierwszym przerzucie, −2 przy drugim i tak dalej. Gdy targujesz się z innym Rzeczniakiem, przy pierwszym przerzucie nic nie wpisuj.*

## Cecha – A co u ciebie?

Raz na okno w czasie Odpoczynku możesz wykonać Plotkowanie. Otrzymujesz wtedy karę 2 kostek do każdego z nich.

*W Foundry: w teście Odpoczynku zaznacz pozycję „Rzeczniacy: A co u ciebie?”. Potem w ramce „Czas wolny (Okno)” na zakładce Postać kliknij „Poszukiwania”, wybierz Plotkowanie, odznacz „Licz jako akcję Okna” i w teście zaznacz tę samą pozycję.*

## Wybór – Pochodzenie

Niemal każdy Rzeczniak wywodzi się z któregoś z pozostałych Plemion – wybierając to plemię, wybierz jedno z poniższych pochodzeń. Otrzymujesz cechę bojową plemienia, z którego się wywodzisz.

*W Foundry: po wybraniu plemienia system zapyta o pochodzenie, a wybrana cecha trafia na kartę. Pod każdym pochodzeniem znajdziesz, co z niego system liczy sam.*

### Gniew Rzeki (Bereg)

Rozgniewani wpadają w niepowstrzymany szał bojowy. Rzeczniacy pochodzący z Beregu mogą użyć reakcji Gniew Morza. Możesz wykupić Łzy Svara tak jak Bereg.

> **Gniew Morza** (reakcja)
> W pierwszej turze każdej walki możesz zdecydować się użyć tej reakcji – jeśli jej użyjesz, wpadasz w Szał. Pod wpływem Gniewu Morza postać nie musi wykonywać akcji ataku, bądź ruchu na początku swojej tury, jednak jeśli przez całą rundę nie wykona akcji ataku, Gniew Morza się kończy.

*W Foundry: przycisk „Gniew Morza” na liście reakcji w zakładce Bitwa zużywa Reakcję i kładzie na postać efekt „Gniew Morza” ze stanem Szał. W walce przycisk jest podświetlony w pierwszej rundzie (gdy byłeś zaskoczony w Turze Zaskoczenia, także w drugiej); później użycie tylko ostrzega. Na początku twojej tury system sprawdza, czy od poprzedniej twojej tury zaatakowałeś: jeśli nie, zdejmuje efekt i pisze o tym w czacie. Gdy użyjesz reakcji po swojej turze w rundzie, najbliższa twoja tura efektu jeszcze nie zdejmuje. Atak liczy się z przycisków ataku na karcie. Łzę Svara kup jak Bereg: przeciągnij ją z kompendium przedmiotów. Licznik „Łzy Svara” w zakładce Bitwa pokazuje, ile Łez możesz wydać, a co drugi Odpoczynek odnawia je sam. Łzę możesz też wydać jak Kość Heroizmu, poza limitem z Woli: prawy klik na karcie testu w czacie i „Wydaj Łzę Svara (jak Kość Heroizmu)”.*

### Napad (Khar)

Wiesz, kiedy wejść do Walki i kiedy z niej wyjść. Pierwsza akcja Ruchu w każdej walce nie zużywa akcji. Raz na walkę możesz aktywować tę zdolność ponownie (znów możesz wykonać darmową akcję Ruchu), gdy po twoim ataku przeciwnik straci przytomność.

*W Foundry: pierwszą akcję Ruchu w walce wykonaj przyciskiem „Ruch” na liście akcji. Nie zużyje ona Akcji, a żeton przesuń sam. Gdy przeciwnik straci przytomność od twojego ataku, następny Ruch z listy też nie zużyje Akcji. Wtedy system zapyta o koszt z zaznaczoną pozycją „Napad (Khar): Darmowa”. Zasady pozwalają na to raz na walkę, więc przy kolejnym takim przeciwniku w tej walce wybierz zwykły koszt.*

### Lwia Brawura (Leorianin)

Leorska pogoń za sławą pcha ich do brawurowych akcji. Rzeczniacy leorskiego pochodzenia rozpoczynają każdy tydzień z trzema Kośćmi Brawury, które działają tak jak Kości Heroizmu, z tym że niewykorzystane przepadają. Kości Brawury odnawiają się po każdej akcji Odpoczynku. Rzeczniak leorskiego pochodzenia otrzymuje dodatkową Kość Brawury zawsze, gdy broni swojego dobrego imienia. Zaczynasz grę z jednym darmowym Brawurowym Popisem – jego opis znajdziesz w Cechach.

*W Foundry: po wybraniu tego pochodzenia postać ma w zakładce Bitwa licznik 3 Kości Brawury: przycisk „Nowy tydzień” odnawia je, a Odpoczynek odnawia je sam. Dodatkową Kość za obronę dobrego imienia dodaj przyciskiem „+1” przy liczniku; licznik nie przekroczy 3. Kość Brawury wydaj z menu wyniku rzutu w czacie (prawy przycisk myszy), tak jak Kość Heroizmu. System zapyta też, który Brawurowy Popis postać dostaje za darmo. Trafia on na kartę z kosztem 0 PD. Kolejne Popisy przeciągnij z kompendium atutów (10 PD każdy).*

### Trofeum Przewodnika (Luborianin)

Otrzymujesz jedno z Luborskich Trofeów Przewodnika. Możesz wykupować Trofea.

*W Foundry: po wybraniu tego pochodzenia system zapyta, które trofeum postać dostaje. Trafia ono do ekwipunku i działa zawsze, bez przełącznika „Noszony”. Same działają Trofeum z Wilka (okno ataku liczy atak z Półflanki na mapie jak z Pełnej Flanki) i Trofeum z Żubra (limit ciężaru na karcie wyższy o 1). Działanie pozostałych trofeów rozegraj przy stole według ich opisu w ekwipunku. Kolejne trofea przeciągnij z kompendium przedmiotów.*

### Odruch (Mazar)

Na początku walki możesz za darmo użyć jednego z posiadanych preparatów alchemicznych. Raz na walkę możesz użyć tej zdolności ponownie, gdy po twoim ataku przeciwnik straci przytomność.

*W Foundry: na początku walki użyj preparatu z panelu Alchemii jak zwykle, a potem kliknij „Interakcja” na liście akcji. Pierwsza Interakcja w walce nie zużyje Akcji. Gdy przeciwnik straci przytomność od twojego ataku, następna Interakcja też nie zużyje Akcji. Wtedy system zapyta o koszt z zaznaczoną pozycją „Odruch (Mazar): Darmowa”. Zasady pozwalają na to raz na walkę, więc przy kolejnym takim przeciwniku w tej walce wybierz zwykły koszt. Przycisk „Rzuć” przy Pyle, Petardzie i Oliwie zużywa Akcję albo Reakcję jak zwykle: oddaj ją sobie na karcie (pole Akcje albo Reakcje w zakładce Bitwa).*

### Krwią i Blizną (Panorianin)

Rzeczniacy panorskiego pochodzenia walczą do końca, a z każdą raną ich determinacja rośnie – za każde stracone 4 punkty życia otrzymujesz premię jednej kości do testów Ataku i Obrony. Możesz wykupować Zaszczytne Blizny.

*W Foundry: okna ataku i obrony mają pozycję „Krwią i Blizną (Panorianin)” z liczbą punktów życia, które postać straciła (z paska Zdrowia), i dodają 1 kość za każde pełne 4. Liczbę możesz poprawić w oknie.*

### Najwierniejsi (Smołycz)

Raz na rundę, gdy masz otrzymać Przypadłość, możesz wykonać test Hartu o trudności 2 – jeśli go zdasz, unikasz jej. Po każdym użyciu tej zdolności otrzymujesz karę 1 kostki do Hartu do końca walki.

*W Foundry: gdy masz otrzymać Przypadłość, kliknij „Najwierniejsi” wśród darmowych działań: otwiera test Hartu o Trudności 2, a czat pisze, czy unikasz Przypadłości. W walce przycisk jest podświetlony, dopóki nie użyjesz go w tej rundzie; drugie użycie w rundzie tylko ostrzega. Okno Hartu ma pozycję „Najwierniejsi (Smołycz)”, która sama odejmuje 1 kość za każde użycie w tej walce. Przypadłość zdejmij albo pomiń sam.*

### Ławica (Starorzeczny)

Otrzymujesz premię jednej kostki do Ataku i Obrony za każdego sąsiadującego sojusznika.

*W Foundry: okna ataku i obrony mają pozycję „Ławica (Starorzeczny)” z liczbą sojuszników obok ciebie i dodają tyle kości. Gdy żetony stoją na mapie, system liczy żetony o tym samym nastawieniu co twój na polach obok; bez mapy wpisz liczbę sam. Liczbę możesz poprawić w oknie.*

### Dziki Ruch (Turianin)

Raz podczas swojej tury możesz wykonać akcję w ramach reakcji. Po użyciu otrzymujesz znacznik Wyczerpania do końca następnej tury. Jeśli użyjesz tej zdolności ponownie, mając już znacznik Wyczerpania, dodaj kolejny. Gdy tracisz znacznik Wyczerpania, tracisz wszystkie.

*W Foundry: na liście reakcji (zakładka Bitwa) kliknij „Dziki Ruch”. Ubywa Reakcja, wraca Akcja, a postać dostaje efekt „Wyczerpanie” z 1 poziomem Zmęczenia. Każde kolejne użycie dodaje w nim poziom i przedłuża go do końca twojej następnej tury, a gdy efekt minie, znikają wszystkie poziomy naraz. Poziomy liczą się do Zmęczenia, więc przy 5 poziomach postać traci przytomność.*
