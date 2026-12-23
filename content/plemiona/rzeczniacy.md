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

## Cecha – Rzeczniackim Targiem

Rzeczniacy są znani ze swojego zamiłowania do targowania, które można nazwać tradycją ludzi rzek. Zaczynasz grę z umiejętnościami Handel i Blef na 1 poziomie. Gdy się targujesz, możesz przyjąć karę 1 kostki i ponownie wykonać rzut na Handel. Gdy targujesz się z innym Rzeczniakiem, przy pierwszym przerzucie nie otrzymujesz tej kary.

## Cecha – A co u ciebie?

Raz na okno w czasie Odpoczynku możesz wykonać Plotkowanie. Otrzymujesz wtedy karę 2 kostek do każdego z nich.

## Wybór – Pochodzenie

Niemal każdy Rzeczniak wywodzi się z któregoś z pozostałych Plemion – wybierając to plemię, wybierz jedno z poniższych pochodzeń. Otrzymujesz cechę bojową plemienia, z którego się wywodzisz.

### Gniew Rzeki (Bereg)

Rozgniewani wpadają w niepowstrzymany szał bojowy. Rzeczniacy pochodzący z Beregu mogą użyć reakcji Gniew Morza. Możesz wykupić Łzy Svara tak jak Bereg.

> **Gniew Morza** (reakcja)
> W pierwszej turze każdej walki możesz zdecydować się użyć tej reakcji – jeśli jej użyjesz, wpadasz w Szał. Pod wpływem Gniewu Morza postać nie musi wykonywać akcji ataku, bądź ruchu na początku swojej tury, jednak jeśli przez całą rundę nie wykona akcji ataku, Gniew Morza się kończy.

### Napad (Khar)

Wiesz, kiedy wejść do Walki i kiedy z niej wyjść. Pierwsza akcja Ruchu w każdej walce nie zużywa akcji. Raz na walkę możesz aktywować tę zdolność ponownie (znów możesz wykonać darmową akcję Ruchu), gdy po twoim ataku przeciwnik straci przytomność.

### Lwia Brawura (Leorianin)

Leorska pogoń za sławą pcha ich do brawurowych akcji. Rzeczniacy leorskiego pochodzenia rozpoczynają każdy tydzień z trzema Kośćmi Brawury, które działają tak jak Kości Heroizmu, z tym że niewykorzystane przepadają. Kości Brawury odnawiają się po każdej akcji Odpoczynku. Rzeczniak leorskiego pochodzenia otrzymuje dodatkową Kość Brawury zawsze, gdy broni swojego dobrego imienia. Zaczynasz grę z jednym darmowym Brawurowym Popisem – jego opis znajdziesz w Cechach.

*W Foundry: po wybraniu tego pochodzenia postać ma w zakładce Bitwa licznik 3 Kości Brawury: przycisk „Nowy tydzień” odnawia je, a Odpoczynek odnawia je sam. Dodatkową Kość za obronę dobrego imienia dodajesz przyciskiem „+1” przy liczniku. Kość Brawury wydajesz z menu wyniku rzutu w czacie (prawy przycisk myszy), tak jak Kość Heroizmu. System zapyta też, który Brawurowy Popis postać dostaje za darmo. Trafia on na kartę z kosztem 0 PD. Kolejne Popisy przeciągnij z kompendium atutów (10 PD każdy).*

### Trofeum Przewodnika (Luborianin)

Otrzymujesz jedno z Luborskich Trofeów Przewodnika. Możesz wykupować Trofea.

*W Foundry: wybrane trofeum trafia do ekwipunku. Trofeum z Wilka działa samo, gdy postać je nosi: atak z Półflanki na mapie liczy się w oknie ataku jak z Pełnej Flanki. Działanie pozostałych trofeów opisuje ich karta przedmiotu.*

### Odruch (Mazar)

Na początku walki możesz za darmo użyć jednego z posiadanych preparatów alchemicznych. Raz na walkę możesz użyć tej zdolności ponownie, gdy po twoim ataku przeciwnik straci przytomność.

### Krwią i Blizną (Panorianin)

Rzeczniacy panorskiego pochodzenia walczą do końca, a z każdą raną ich determinacja rośnie – za każde stracone 4 punkty życia otrzymujesz premię jednej kości do testów Ataku i Obrony. Możesz wykupować Zaszczytne Blizny.

*W Foundry: okna ataku i obrony mają pozycję „Krwią i Blizną (Panorianin)” z liczbą punktów życia, które postać straciła (z paska Zdrowia), i dodają 1 kość za każde pełne 4. Liczbę możesz poprawić w oknie.*

### Najwierniejsi (Smołycz)

Raz na rundę, gdy masz otrzymać Przypadłość, możesz wykonać test Hartu o trudności 2 – jeśli go zdasz, unikasz jej. Po każdym użyciu tej zdolności otrzymujesz karę 1 kostki do Hartu do końca walki.

### Ławica (Starorzeczny)

Otrzymujesz premię jednej kostki do Ataku i Obrony za każdego sąsiadującego sojusznika.

*W Foundry: okna ataku i obrony mają pozycję „Ławica (Starorzeczny)” z liczbą sojuszników obok ciebie i dodają tyle kości. Gdy żetony stoją na mapie, system liczy żetony o tym samym nastawieniu co twój na polach obok; bez mapy wpisz liczbę sam. Liczbę możesz poprawić w oknie.*

### Dziki Ruch (Turianin)

Raz podczas swojej tury możesz wykonać akcję w ramach reakcji. Po użyciu otrzymujesz znacznik Wyczerpania do końca następnej tury. Jeśli użyjesz tej zdolności ponownie, mając już znacznik Wyczerpania, dodaj kolejny. Gdy tracisz znacznik Wyczerpania, tracisz wszystkie.
