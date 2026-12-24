---
typ: plemie
nazwa: Smołycze
jezyki: "Panorski, Smolne Znaki"
umiejetnosci:
  wiedza: 1
  blef: 1
  empatia: 1
premie:
  - umiejetnosc: blef
    nazwa: "Maski Smołyczy: rozmówca nie widzi twarzy"
    wartosc: 1
  - umiejetnosc: perswazja
    nazwa: "Maski Smołyczy: rozmówca nie widzi twarzy"
    wartosc: 1
efekty:
  # Przyzwyczajenie: Wytrzymałość wyższa o 1.
  - statystyka: zatrucie
    wartosc: 1
  # Milczący Słuchacze: Plotkowanie (test Blefu) można wykonać Empatią albo Ukrywaniem (pozycje do zaznaczenia w oknie Blefu).
  - zamianaUmiejetnosci: blef
    umiejetnosc: empatia
    zawsze: false
  - zamianaUmiejetnosci: blef
    umiejetnosc: ukrywanie
    zawsze: false
  # Najwierniejsi: darmowy test Hartu o Trudności 2 przed Przypadłością (podświetlony raz na rundę)
  # i −1 kość do Hartu za każde udane użycie w tej walce (liczy pamięć walki).
  - darmowe: unikPrzypadlosci
    nazwa: Najwierniejsi
    opis: Raz na rundę, gdy masz otrzymać Przypadłość, test Hartu o Trudności 2; zdany unika jej.
    gdy: razNaRunde
  - pula: hart
    wartosc: -1
    zaKazde: udanyUnikPrzypadlosciWalka
ekwipunek: ["Maska Pylarza"]
---
Smołycze to lud zamieszkujący Czarne Klify – brzeg Spalonego Morza – i to właśnie smolistej wodzie tego wypalonego magią morza zawdzięczają swoje miano. To najbardziej tajemniczy i skryty ze wszystkich ludów zamieszkujących Panleorię, a właściwie jej najbardziej nieprzystępne tereny, spowite trującym dymem – Oddechem – unoszącym się znad śmiertelnie niebezpiecznego, pożerającego każdą żywą istotę morza. Większość Smołyczy nigdy nie zdejmuje z twarzy charakterystycznych, niepokojących masek, dzięki którym mogą oddychać nawet pośród zatrutych oparów Spalonego Morza.

Jako plemię Smołycze nie mają swego kraju, własnego księcia ani nawet własnego języka. Zamieszkują Czarne Klify, ciągnące się przez trzy położone wzdłuż Spalonego Morza księstwa: Khar, Leorię oraz Turię. Smołycze nie mają świeckiego przywódcy, a życiem tego plemienia kieruje tajemniczy Zakon Iskierników, palący wieczne ognie wzdłuż klifów. Choć Smołycze zamieszkują trzy księstwa, zwykle nie uczą się lokalnych języków – by uniknąć niebezpieczeństwa związanego z Oddechem, porozumiewają się głównie na migi, za pomocą tak zwanych Smolnych Znaków, lub Mową Iskier, pozwalającą na komunikację na większe odległości.

Większość Smołyczy, zwanych też – za sprawą wykutych z żelaza łodzi – Żelaznymi Żeglarzami, żyje z handlu i transportu dóbr po Spalonym Morzu. Stąd też znani są ze swych umiejętności kupieckich, zaskakujących, zważywszy, że bardzo rzadko porozumiewają się słowami, a także doskonałej wiedzy o żegludze i prowadzeniu statków.

Tajemnicze maski sprawiają, że inne ludy Panleorii podchodzą do Smołyczy z dystansem, często wręcz ze strachem. Życie w skrajnie niebezpiecznym miejscu sprawia, że Smołycze traktują każdy dzień jak ostatni i często nie potrafią ocenić, czy sytuacja, w której się znaleźli, jest naprawdę niebezpieczna – stąd też narodziło się powiedzenie „Szalony jak Smołycz”. Być może właśnie tryb życia Żelaznych Żeglarzy sprawia, że często myślą nieszablonowo i potrafią swymi pomysłami zaskoczyć niemal każdego.

Ośrodkami życia Smołyczy są największe z ich miast: Smołycz, leżący w miejscu, gdzie Wółka wpada do Spalonego Morza, i prastara Czerinha, siedziba zakonu Iskierników i serce Łańcucha Iskier – sieci latarni morskich ciągnących się wzdłuż całych Czarnych Klifów.

Smołycze jako jedyny z ludów nie mają swego księcia, a zatem nie mają też herbu, z którym mogliby się identyfikować.

- **Smolne Znaki** – Smołycze nie mają własnego języka i zwykle porozumiewają się wspólnym dla wszystkich krain językiem panorskim lub charakterystyczną mową znaków (czymś na kształt uproszczonego języka migowego), dzięki której mogą przekazywać sobie informacje nawet w maskach. Smolne Znaki to nie tylko język migowy, ale również język Iskier (błysków), dzięki któremu mogą przekazywać i odbierać informacje na większe odległości. Smołycze rozpoczynają grę ze znajomością języka Panorskiego i znajomością Smolnych Znaków.

## Cecha – Przyzwyczajenie

Zaczynasz grę z umiejętnością Wiedza na 1 poziomie. Twoja Wytrzymałość jest wyższa o 1 – możesz otrzymać o 1 zatrucie więcej.

*W Foundry: Wiedzę na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Wytrzymałość na karcie jest już wyższa o 1.*

## Cecha – Maski Smołyczy

Każdy Smołycz rozpoczyna grę z Maską Pylarza. Jako że Smołycze nie widzą w czasie rozmowy swoich twarzy, muszą skupiać się bardziej na mowie ciała niż na słowach. Zaczynasz grę z umiejętnościami Blef i Empatia na 1 poziomie. Otrzymujesz premię 1 kostki do testów Blefu i Perswazji, gdy druga strona nie widzi twojej twarzy.

*W Foundry: Maskę Pylarza oraz Blef i Empatię na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy druga strona nie widzi twojej twarzy, zaznacz w oknie testu Blefu albo Perswazji pozycję „Maski Smołyczy: rozmówca nie widzi twarzy”.*

## Cecha – Milczący Słuchacze

Gdy wykonujesz akcję Plotkowania, nie dajesz się zauważyć – możesz ją wykonać za pomocą Empatii lub Ukrywania.

*W Foundry: Plotkowanie to test Blefu. Okno testu Blefu ma dwie pozycje „Smołycze”: rzut Intuicją i Empatią albo Zręcznością i Ukrywaniem. Przy Plotkowaniu zaznacz jedną z nich.*

## Cecha – Najwierniejsi

Przez lata na brzegu Spalonego Morza Smołycze opierali się śmiertelnemu niebezpieczeństwu Oddechu tylko dzięki sile swojego Hartu. Raz na rundę, gdy masz otrzymać Przypadłość, możesz wykonać test Hartu o trudności 2 – jeśli go zdasz, unikasz jej. Po każdym udanym użyciu tej zdolności otrzymujesz karę 1 kostki do Hartu do końca walki.

*W Foundry: gdy masz otrzymać Przypadłość, kliknij „Najwierniejsi” wśród darmowych działań: otwiera test Hartu o Trudności 2, a czat pisze, czy unikasz Przypadłości. W walce przycisk jest podświetlony, dopóki nie użyjesz go w tej rundzie; drugie użycie w rundzie tylko ostrzega. Okno Hartu ma pozycję „Smołycze”, która sama odejmuje 1 kość za każde udane użycie w tej walce. Przypadłość zdejmij albo pomiń sam.*
